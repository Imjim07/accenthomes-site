export {};

declare global {
  interface PaystackTransaction {
    reference: string;
    status: string;
    trans?: string;
    message?: string;
  }

  interface PaystackSetupOptions {
    key: string;
    email: string;
    amount: number;
    currency: string;
    ref: string;
    callback: (response: PaystackTransaction) => void;
    onClose: () => void;
  }

  interface PaystackHandler {
    openIframe: () => void;
  }

  interface Window {
    PaystackPop?: {
      setup: (options: PaystackSetupOptions) => PaystackHandler;
    };
  }
}
