import { tr } from '../../../i18n/config';
// Copyright (C) 2026 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

const DEFAULT_WORKER_TIMEOUT_MS = 8000;

export const executeWithTimeout = async <T>(
    promise: Promise<T>,
    operation: string,
    timeoutMs = DEFAULT_WORKER_TIMEOUT_MS
): Promise<T> => {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    try {
        return await Promise.race([
            promise,
            new Promise<T>((_, reject) => {
                timeoutId = setTimeout(() => {
                    reject(new Error(tr("{0} timed out after {1}ms. Please try refreshing the page.", operation, timeoutMs)));
                }, timeoutMs);
            }),
        ]);
    } finally {
        if (timeoutId !== null) {
            clearTimeout(timeoutId);
        }
    }
};
