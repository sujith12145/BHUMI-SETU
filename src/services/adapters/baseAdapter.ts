/**
 * BHUMI-SETU — Base Abstract Government API Adapter
 */

import {
  AdapterStatus,
  AdapterHealth,
  AdapterCallLog,
  AdapterResponse,
  DataProvenance,
} from './adapterTypes';

export abstract class BaseGovAdapter {
  abstract readonly adapterId: string;
  abstract readonly name: string;
  abstract readonly systemCode: string;
  abstract readonly endpointUrl: string;
  abstract readonly defaultStatus: AdapterStatus;
  abstract readonly sourceUrl: string;
  abstract readonly sourceVersion: string;

  protected totalCalls = 0;
  protected successfulCalls = 0;
  protected lastCallTimestamp: string | null = null;
  protected totalLatencyMs = 0;
  protected forceFail = false;

  /**
   * Helper to simulate network latency
   */
  protected async delay(ms: number = 200): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Construct standard provenance metadata object
   */
  protected getProvenance(dataAsOf: string = '2026-09-12T10:00:00Z'): DataProvenance {
    return {
      source_name: `${this.name} (${this.systemCode})`,
      source_url: this.sourceUrl,
      retrieved_at: new Date().toISOString(),
      source_version: this.sourceVersion,
      data_as_of: dataAsOf,
      is_mock: true,
    };
  }

  /**
   * Toggle forced failure mode for failure handling testing
   */
  public setForcedFailure(fail: boolean): void {
    this.forceFail = fail;
  }

  /**
   * Get health metrics for this adapter
   */
  public getHealth(): AdapterHealth {
    const successRate = this.totalCalls === 0 ? 100 : Math.round((this.successfulCalls / this.totalCalls) * 100);
    const avgLatencyMs = this.totalCalls === 0 ? 180 : Math.round(this.totalLatencyMs / this.totalCalls);

    return {
      adapterId: this.adapterId,
      name: this.name,
      systemCode: this.systemCode,
      status: this.forceFail ? 'UNAVAILABLE' : this.defaultStatus,
      lastCallTimestamp: this.lastCallTimestamp,
      successRate: this.forceFail ? 0 : successRate,
      avgLatencyMs,
      totalCalls: this.totalCalls,
      healthDetails: this.forceFail
        ? 'SYSTEM ALERT: Simulated connection timeout or API service degradation'
        : `Service functional in ${this.defaultStatus} mode. Endpoint ping responsive.`,
      endpointUrl: this.endpointUrl,
    };
  }

  /**
   * Execute request with simulated latency, logging, and error handling
   */
  protected async executeRequest<T>(
    endpoint: string,
    method: 'GET' | 'POST',
    params: Record<string, any>,
    handler: () => T | Promise<T>,
    fallbackData?: T
  ): Promise<AdapterResponse<T>> {
    const startTime = performance.now();
    this.totalCalls++;
    this.lastCallTimestamp = new Date().toISOString();

    // Randomize latency slightly (150ms - 350ms)
    const simulatedLatency = Math.floor(Math.random() * 200) + 150;
    await this.delay(simulatedLatency);

    const endTime = performance.now();
    const actualLatencyMs = Math.round(endTime - startTime);
    this.totalLatencyMs += actualLatencyMs;

    // Check for forced failure simulation
    if (this.forceFail) {
      const errorMsg = `HTTP 503 Service Unavailable: ${this.name} API Gateway connection failed.`;
      
      // Log call
      this.logCall({
        id: `call-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        adapterId: this.adapterId,
        adapterName: this.name,
        endpoint,
        requestMethod: method,
        requestParams: params,
        responseStatus: 503,
        latencyMs: actualLatencyMs,
        timestamp: this.lastCallTimestamp,
        isSuccess: false,
        errorDetails: errorMsg,
      });

      if (fallbackData !== undefined) {
        return {
          success: false,
          status: 503,
          data: fallbackData,
          provenance: this.getProvenance(),
          latencyMs: actualLatencyMs,
          endpoint,
          timestamp: this.lastCallTimestamp,
          error: `${errorMsg} (Using cached fallback data)`,
        };
      }

      return {
        success: false,
        status: 503,
        data: null,
        provenance: this.getProvenance(),
        latencyMs: actualLatencyMs,
        endpoint,
        timestamp: this.lastCallTimestamp,
        error: errorMsg,
      };
    }

    try {
      const result = await handler();
      this.successfulCalls++;

      // Log success
      this.logCall({
        id: `call-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        adapterId: this.adapterId,
        adapterName: this.name,
        endpoint,
        requestMethod: method,
        requestParams: params,
        responseStatus: 200,
        latencyMs: actualLatencyMs,
        timestamp: this.lastCallTimestamp,
        isSuccess: true,
      });

      return {
        success: true,
        status: 200,
        data: result,
        provenance: this.getProvenance(),
        latencyMs: actualLatencyMs,
        endpoint,
        timestamp: this.lastCallTimestamp,
      };
    } catch (err: any) {
      const errorMsg = err.message || 'Internal Adapter Error';
      
      this.logCall({
        id: `call-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        adapterId: this.adapterId,
        adapterName: this.name,
        endpoint,
        requestMethod: method,
        requestParams: params,
        responseStatus: 500,
        latencyMs: actualLatencyMs,
        timestamp: this.lastCallTimestamp,
        isSuccess: false,
        errorDetails: errorMsg,
      });

      return {
        success: false,
        status: 500,
        data: fallbackData || null,
        provenance: this.getProvenance(),
        latencyMs: actualLatencyMs,
        endpoint,
        timestamp: this.lastCallTimestamp,
        error: errorMsg,
      };
    }
  }

  // Registry hook for global call logging
  private logCall(log: AdapterCallLog): void {
    if ((globalThis as any).__BHUMI_ADAPTER_LOGGER__) {
      (globalThis as any).__BHUMI_ADAPTER_LOGGER__(log);
    }
  }
}
