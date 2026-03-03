import { StepHandler, StepResponse } from '../types/stepHandler';
import { InformationComponent } from '../components/informationComponent';
import { JourneyExecutor } from '../journeyExecutor';
import { addLoadingButtonClickListener, sanitizeHtml, setMainContent, getInputValue } from '../common';

/**
 * Handles the initial step of the journey.
 * Presents a start screen with an option to begin the journey and input additional parameters.
 */
export class StartStepHandler implements StepHandler {
  private readonly BUTTON_ID = 'start_journey_button';

  public async handle(): Promise<StepResponse | void> {
    return new Promise<StepResponse | void>(() => {
      const html = this.generateHtml();
      setMainContent(html);

      this.setEventListeners();
    });
  }

  protected generateHtml() {
    const html = /* HTML */ `<div class="column">
      ${InformationComponent(
        'Welcome',
        `Click the button below to start the journey <b>fcea481d-87f2-4f35-8b0e-f6fd8f6a3a2e</b>`,
        'Start journey',
        this.BUTTON_ID,
      )}
      <div id="additional_params" class="column">
        <textarea id="additional_params_input" placeholder="Additional params json object"></textarea>
      </div>
    </div>`;

    return sanitizeHtml(html);
  }

  protected setEventListeners() {
    addLoadingButtonClickListener(`#${this.BUTTON_ID}`, () => {
      const executor = new JourneyExecutor();

      const additionalParamsInput = getInputValue('#additional_params_input');
      if (additionalParamsInput) {
        try {
          executor.startJourney(JSON.parse(additionalParamsInput));
        } catch (e) {
          throw e;
        }
      } else {
        executor.startJourney();
      }
    });
  }
}
