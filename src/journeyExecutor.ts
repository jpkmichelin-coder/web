import { StepHandlers, UiStepType } from './stepHandlers';
import { getElement } from './common.ts';
import { config } from './config';
import { IdoJourneyActionType, IdoServiceResponse } from './types/sdk_interfaces';
import { IdoSdkState, SdkState } from './sdkState';

/**
 * JourneyExecutor class is responsible for managing the execution of a user journey.
 * It handles starting new journeys, resuming ongoing journeys, and processing individual journey steps.
 * The class interacts with the IDO SDK to manage the journey state and progression.
 */
export class JourneyExecutor {
  public async startJourney(additionalParams?: any) {
    console.log('Starting journey');

    try {
      // Initiate the journey
      const idoResponse = await window.tsPlatform.ido.startJourney(config.journeyName, { additionalParams });
      let debugPin: string | undefined;

      // Generate a debug PIN only if the journey is in an active state
      if (this.isJourneyActive(idoResponse.journeyStepId)) {
        debugPin = await window.tsPlatform.ido.generateDebugPin();
      }

      // Begin executing the journey steps
      await this.executeJourney(idoResponse, debugPin);
    } catch (e: any) {
      console.error('Failed to start journey', e);
      await StepHandlers[UiStepType.Error].handle(e);
    }
  }

  public async resumeJourney(state: IdoSdkState) {
    console.log('Restoring from serialized state');

    try {
      // Attempt to restore the journey from a previously saved state
      const idoResponse = window.tsPlatform.ido.restoreFromSerializedState(state.state);
      const debugPin = state.debugPin;

      // Continue the journey from the restored state
      await this.executeJourney(idoResponse, debugPin);
    } catch (e: any) {
      console.error('Failed to resume journey', e);
      await StepHandlers[UiStepType.Error].handle(e);
    }
  }

  /**
   * A function that sequentially executes each step in the journey
   * Each subsequent step is determined by the SDK's response to the previous step
   */
  private async executeJourney(idoResponse: IdoServiceResponse | undefined, debugPin: string | undefined) {
    try {
      do {
        // Save the current state to allow for journey resumption
        await SdkState.setState(debugPin);
        this.setDebugPin(debugPin);

        console.log('Handling step', idoResponse);
        // Process the current step and get the next step's response
        // The loop continues as long as there's a next step
        idoResponse = await this.handleJourneyStep(idoResponse);
      } while (idoResponse);
    } catch (e: any) {
      console.error('Failed during executing journey', e);
      await StepHandlers[UiStepType.Error].handle(e);
    }
  }

  private async handleJourneyStep(
    idoResponse: IdoServiceResponse | undefined,
  ): Promise<IdoServiceResponse | undefined> {
    if (!idoResponse) {
      throw new Error(`No response`);
    }

    const stepId = idoResponse.journeyStepId;
    if (!stepId) {
      throw new Error(`No journey step ID in response`);
    }

    // Select the appropriate step handler for the current journey step
    console.debug(`handle journey step ${stepId}`);
    const handler = StepHandlers[stepId];
    if (!handler) {
      throw new Error(
        `No handler for journey step ${stepId}.</br></br>If you modified the journey after the code was downloaded,</br>downloading new code will fix this problem.`,
      );
    }

    // Process the current step using its specific handler
    const uiResponse = await handler.handle(idoResponse);

    // If the handler doesn't return a response, it signals the end of the journey
    if (!uiResponse) {
      return;
    }

    // Submit the client response to the SDK and return the next step's input data
    return window.tsPlatform.ido.submitClientResponse(uiResponse.options, uiResponse.data);
  }

  /**
   * Check if the journey is still active (not in Success or Rejection state)
   */
  private isJourneyActive(journeyStepId: IdoJourneyActionType | string | undefined) {
    return IdoJourneyActionType.Success !== journeyStepId && IdoJourneyActionType.Rejection !== journeyStepId;
  }

  /**
   * Set up the debug PIN display and copy functionality in the UI
   */
  private setDebugPin(debugPin?: string) {
    if (debugPin) {
      getElement<HTMLDivElement>('#debug-pin')!.innerHTML = /* HTML */ `<img
          src="/grey-info.svg"
          title="Use this pin in the journey debugger in order to debug this experience"
        />
        <div class="key">Debug PIN:</div>
        <div class="value">${debugPin}</div>
        <img src="/copy.svg" id="debug-pin-copy" />`;

      const copyButton = getElement<HTMLImageElement>('#debug-pin-copy');
      copyButton?.addEventListener('click', () => {
        navigator.clipboard.writeText(debugPin!);
        copyButton.src = '/check.svg';
        setTimeout(() => {
          copyButton.src = '/copy.svg';
        }, 3000);
      });
    }
  }
}
