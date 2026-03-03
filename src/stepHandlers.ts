import { StepHandler, StepResponse } from './types/stepHandler';
import { IdoJourneyActionType } from './types/sdk_interfaces';
import { StartStepHandler } from './steps/startStepHandler';
import { ErrorStepHandler } from './steps/errorStepHandler';
import { RejectAccessStepHandler } from './steps/rejectAccessStepHandler';
import { DebugBreakpointStepHandler } from './steps/debugBreakpointStepHandler';
import { DisplayInformationStepHandler } from './steps/displayInformationStepHandler';
import { CompleteJourneyStepHandler } from './steps/completeJourneyStepHandler';
import { FormHelloWorldFormStepHandler } from './steps/formHelloWorldFormStepHandler';

/**
 * Extends the IdoJourneyActionType with additional custom step types that are not included in sdk.
 * This object defines all possible steps in the user journey.
 */
export const UiStepType = {
  ...IdoJourneyActionType,
  ['Start']: 'step:start',
  ['Error']: 'step:error',
  ['HelloWorldForm']: 'hello_world_form',
};

/**
 * Define the type of the function used to resolve steps in the journey.
 * This type is used to provide a consistent interface for step resolution across different handlers.
 */
export type StepResolver = (value: PromiseLike<StepResponse | void> | StepResponse | void) => void;

/**
 * Maps each step type to its corresponding handler instance.
 * This object is used to dynamically select the appropriate handler for each step of the journey.
 */
export const StepHandlers: { [key: string]: StepHandler } = {
  [UiStepType['Start']]: new StartStepHandler(),
  [UiStepType['Error']]: new ErrorStepHandler(),
  [UiStepType['Rejection']]: new RejectAccessStepHandler(),
  [UiStepType['DebugBreak']]: new DebugBreakpointStepHandler(),
  [UiStepType['Information']]: new DisplayInformationStepHandler(),
  [UiStepType['Success']]: new CompleteJourneyStepHandler(),
  [UiStepType['HelloWorldForm']]: new FormHelloWorldFormStepHandler(),
};
