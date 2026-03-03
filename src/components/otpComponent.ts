'use strict';

export const OTP_COMPONENT_INPUT_ID = 'otp-input';

/**
 * Generates an HTML string for an OTP (One-Time Password) input component.
 */
export function OTPComponent(inputCount: number): string {
  let inputsHtml = '';
  for (let i = 0; i < inputCount; i++) {
    inputsHtml += '<input type="text" />';
  }

  return `
    <div id="${OTP_COMPONENT_INPUT_ID}" class="otp">
      ${inputsHtml}
    </div>
    `;
}
