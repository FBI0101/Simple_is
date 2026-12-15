import { requireOptionalNativeModule } from "expo";

import type { SimpleIsYtDlpNativeModule } from "./SimpleIsYtDlp.types";

export default requireOptionalNativeModule<SimpleIsYtDlpNativeModule>("SimpleIsYtDlp");
