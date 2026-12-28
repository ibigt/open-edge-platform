import { tr } from '../i18n/config';
// Copyright (C) 2026 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import dayjs from 'dayjs';

const DATE_TIME_FORMAT = tr("DD MMM YYYY, hh:mm A");

const formatFilterDate = (date: string): string => dayjs(date).format(tr("DD/MM/YYYY HH:mm"));

export const formatDateRangeStart = (date: string): string => tr("From {0}", formatFilterDate(date));

export const formatDateRangeEnd = (date: string): string => tr("To {0}", formatFilterDate(date));

export const formatDateTime = (dateString: string | null | undefined, fallback = '-'): string => {
    if (!dateString) return fallback;

    const date = dayjs(dateString);

    return date.isValid() ? date.format(DATE_TIME_FORMAT) : fallback;
};

export const formatTrainingDateTime = (dateString: string | null | undefined): string => {
    if (!dateString) return '-';

    const date = dayjs(dateString);

    if (!date.isValid()) return '-';

    //      01 Oct 2025
    //      11:07 AM
    return date.format(tr("DD MMM YYYY hh:mm A"));
};
