/**
 * BHUMI-SETU — NIC SMS Gateway Mock API Adapter
 * Handles dispatching official acquisition notice alerts, compensation DBT notifications, and hearing schedules.
 */

import { BaseGovAdapter } from './baseAdapter';
import { AdapterStatus, AdapterResponse, SMSSendRequest, SMSSendResponse } from './adapterTypes';

export class SMSAdapter extends BaseGovAdapter {
  readonly adapterId = 'sms-adapter';
  readonly name = 'NIC SMS Gateway Service';
  readonly systemCode = 'SMS-GATEWAY-DEMO';
  readonly endpointUrl = '/api/adapters/sms/send';
  readonly defaultStatus: AdapterStatus = 'ONLINE';
  readonly sourceUrl = 'https://mgov.gov.in/api/v2/sms/dispatch';
  readonly sourceVersion = 'v2.1.0-MGOV';

  /**
   * POST /api/adapters/sms/send
   */
  public async sendSMS(payload: SMSSendRequest): Promise<AdapterResponse<SMSSendResponse>> {
    return this.executeRequest<SMSSendResponse>(
      this.endpointUrl,
      'POST',
      {
        recipient_phone: payload.recipient_phone,
        template_id: payload.template_id || 'DLT-11029381',
        language: payload.language || 'EN',
      },
      () => {
        const msgId = `MSG-NIC-${Date.now()}-${Math.floor(Math.random() * 8999 + 1000)}`;

        return {
          sent: true,
          message_id: msgId,
          gateway_response: '200 OK - Dispatched to Telecom Operator SMSC',
          dispatch_time: new Date().toISOString(),
          sms_credits_remaining: 148920,
        };
      },
      {
        sent: false,
        message_id: 'MSG-FAILED',
        gateway_response: '500 Gateway Timeout - Cached Retry Queued',
        dispatch_time: new Date().toISOString(),
        sms_credits_remaining: 148920,
      }
    );
  }
}

export const smsAdapter = new SMSAdapter();
