/**
 * Type guard for Telegram API response
 */
function isTelegramResponse(data: unknown): data is { ok: boolean; result: boolean; description?: string; error_code?: number } {
  if (typeof data !== 'object' || data === null) {
    return false;
  }
  const obj = data as Record<string, unknown>;
  return typeof obj.ok === 'boolean' && typeof obj.result === 'boolean';
}

/**
 * Webhook class for managing Telegram bot webhook configuration.
 * Handles setting up and configuring webhooks for Telegram bots.
 */
export default class Webhook {
  /** Base URL for the Telegram Bot API */
  private readonly api: URL;

  /** Webhook URL that Telegram will send updates to */
  private readonly webhook: URL;

  /**
   * Creates a new Webhook instance.
   *
   * @param token - The Telegram bot token
   * @param request - The incoming request object used to determine the webhook URL
   */
  constructor(token: string, request: Request) {
    this.api = new URL(`https://api.telegram.org/bot${token}`);
    this.webhook = new URL(`${new URL(request.url).origin}/${token}`);
  }

  /**
   * Sets the webhook URL for the Telegram bot.
   *
   * @returns Promise that resolves to a Response with informative JSON about the webhook status
   * @throws Will throw an error if the fetch request fails
   */
  async set(): Promise<Response> {
    const baseUrl = this.api.toString();
    const url = new URL(`${baseUrl}${baseUrl.endsWith('/') ? '' : '/'}setWebhook`);

    // Configure webhook parameters
    const params = new URLSearchParams({
      url: this.webhook.toString(),
      max_connections: '100',
      allowed_updates: JSON.stringify(['message', 'inline_query', 'business_message', 'business_connection']),
      drop_pending_updates: 'true',
    });

    try {
      const response = await fetch(`${url.toString()}?${params.toString()}`);
      
      // Check content type
      const contentType = response.headers.get('content-type') ?? '';
      console.log('Telegram API response status:', response.status);
      console.log('Telegram API response content-type:', contentType);
      
      // Get response text first to see what we're dealing with
      const responseText = await response.text();
      console.log('Telegram API raw response:', responseText);
      
      let data: unknown;
      try {
        data = JSON.parse(responseText);
      } catch {
        // If response is not JSON, return it as text
        return new Response(JSON.stringify({
          success: false,
          message: 'Telegram API returned non-JSON response',
          raw_response: responseText
        }), {
          status: response.status,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      
      if (!isTelegramResponse(data)) {
        return new Response(JSON.stringify({
          success: false,
          message: 'Invalid response from Telegram API',
          received_data: data
        }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      
      if (data.ok) {
        const successResponse = {
          success: true,
          message: 'Webhook set successfully',
          webhook_url: this.webhook.toString(),
          description: data.description ?? 'Webhook was set',
          result: data.result
        };
        console.log('Returning success response:', JSON.stringify(successResponse));
        return new Response(JSON.stringify(successResponse), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      } else {
        return new Response(JSON.stringify({
          success: false,
          message: 'Failed to set webhook',
          error: data.description ?? 'Unknown error',
          error_code: data.error_code
        }), {
          status: response.status,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    } catch (error) {
      console.error('Failed to set webhook:', error);
      return new Response(JSON.stringify({
        success: false,
        message: 'Failed to set webhook',
        error: error instanceof Error ? error.message : String(error)
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  }

  /**
   * Removes the webhook configuration from Telegram.
   *
   * @returns Promise that resolves to the fetch response from Telegram
   * @throws Will throw an error if the fetch request fails
   */
  async delete(): Promise<Response> {
    const baseUrl = this.api.toString();
    const url = new URL(`${baseUrl}${baseUrl.endsWith('/') ? '' : '/'}deleteWebhook`);

    try {
      return await fetch(url.toString());
    } catch (error) {
      console.error('Failed to delete webhook:', error);
      throw error;
    }
  }
}
