import { NativeModule } from "expo";

export type DownloadProgressEvent = {
  requestId: string;
  progress: number;
  etaSeconds: number;
};

export type DownloadResult = {
  uri: string;
  fileName: string;
  videoId: string;
};

export type SimpleIsYtDlpModuleEvents = {
  onDownloadProgress: (event: DownloadProgressEvent) => void;
};

export declare class SimpleIsYtDlpNativeModule extends NativeModule<SimpleIsYtDlpModuleEvents> {
  downloadAsync(url: string, requestId: string): Promise<DownloadResult>;
}
