import { config } from './config';

/**
 * Represents the state of the IDO SDK.
 */
export interface IdoSdkState {
  state: string;
  debugPin?: string;
  expiresAt: number;
}

/**
 * Manages the storage and retrieval of SDK state in session storage.
 * Storing the state allows handling scenarios like page-refresh, or redirect back from an OIDC flow.
 */
export class SdkState {
  public static LOCAL_STORAGE_KEY = 'idoSdkState';

  /**
   * Retrieves the current SDK state from session storage.
   */
  public static getState() {
    const state = sessionStorage.getItem(SdkState.LOCAL_STORAGE_KEY);

    if (state) {
      const parsedState: IdoSdkState = JSON.parse(state);

      if (parsedState.expiresAt > new Date().getTime()) {
        return parsedState;
      } else {
        SdkState.clearSessionStorage();
      }
    }
  }

  /**
   * Saves the current SDK state to session storage.
   */
  public static async setState(debugPin?: string) {
    const newState: IdoSdkState = {
      state: window.tsPlatform.ido.serializeState(),
      expiresAt: new Date().getTime() + config.stateExpirationTimeInMilliseconds,
      debugPin,
    };

    sessionStorage.setItem(SdkState.LOCAL_STORAGE_KEY, JSON.stringify(newState));
  }

  /**
   * Clears the SDK state from session storage.
   */
  public static clearSessionStorage() {
    sessionStorage.removeItem(SdkState.LOCAL_STORAGE_KEY);
  }
}
