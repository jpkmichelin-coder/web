import { StepHandler, StepResponse } from '../types/stepHandler';
import { InformationComponent } from '../components/informationComponent';
import { addLoadingButtonClickListener, parseJwt, restartApp, sanitizeHtml, setMainContent } from '../common';
import { IdoServiceResponse } from '../types/sdk_interfaces';

/**
 * Handles the final step of the journey.
 * Displays completion message, shows received token if any, and provides option to restart the journey.
 */
export class CompleteJourneyStepHandler implements StepHandler {
  private readonly BUTTON_ID = 'restart_button';

  public async handle(input?: IdoServiceResponse): Promise<StepResponse | void> {
    return new Promise<StepResponse | void>(() => {
      const html = this.generateHtml(input);
      setMainContent(html);

      this.setEventListeners();
      // Note: This promise never resolves, effectively ending the journey
    });
  }
  protected generateHtml(input?: IdoServiceResponse) {
    const token = input?.token && parseJwt(input.token);
    const html = InformationComponent(
      'Journey completed successfully!',
      token
        ? `<div>Token received:</div>
           <pre>${token}</pre>`
        : '',
      'Restart',
      this.BUTTON_ID,
    );

    return sanitizeHtml(html);
  }

  protected setEventListeners() {
    addLoadingButtonClickListener(`#${this.BUTTON_ID}`, () => {
      restartApp();
    });
  }
}
