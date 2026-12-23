// throw せず `fail(err.message)` を Result として返すと `server.ts` の `toPublicError` を経由せず内部 message が LLM / クライアントへ漏れるので、`PrivateApiError` 以外の message は汎用文に置き換える。

import { fail } from '../../lib/result.js';
import { getBitbankErrorMessage } from '../lib/bitbank-errors.js';
import { PrivateApiError } from './client.js';

export interface FailPrivateToolErrorOptions {
	remapBitbankCode?: boolean;
	/** 状態を変える POST で、処理されたか分からない失敗にだけ添える案内。 */
	outcomeUnknownHint?: string;
}

// bitbank のタイムアウト（10005）と、理由を示さないシステムエラー。受理の有無を判断できない。
const OUTCOME_UNKNOWN_CODES = new Set([10001, 10003, 10005, 70001, 70002, 70003, 70012]);

// 5xx・タイムアウト・切断・読めない応答では、bitbank が要求を処理し終えていることがある。
function isOutcomeUnknown(err: unknown): boolean {
	if (!(err instanceof PrivateApiError)) return true;
	if (err.errorType !== 'upstream_error') return false;
	if (err.bitbankCode != null) return OUTCOME_UNKNOWN_CODES.has(err.bitbankCode);
	return err.statusCode == null || err.statusCode < 300 || err.statusCode >= 500;
}

export function failPrivateToolError(
	err: unknown,
	fallbackMessage: string,
	opts: FailPrivateToolErrorOptions = {},
): ReturnType<typeof fail> {
	const hint = opts.outcomeUnknownHint && isOutcomeUnknown(err) ? `。${opts.outcomeUnknownHint}` : '';
	if (err instanceof PrivateApiError) {
		const message =
			opts.remapBitbankCode && err.bitbankCode != null
				? (getBitbankErrorMessage(err.bitbankCode) ?? err.message)
				: err.message;
		return fail(`${message}${hint}`, err.errorType);
	}
	return fail(`${fallbackMessage}${hint}`, 'upstream_error');
}
