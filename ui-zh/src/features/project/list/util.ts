import { tr } from '../../../i18n/config';
// Copyright (C) 2025-2026 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import type { Task, TaskType } from '@/api/types';
import dayjs from 'dayjs';

import { isMultiLabelClassificationTask } from '../task-type-guards';

export const formatCreationDate = (creationDate: string) => {
    return dayjs(creationDate).format(tr("D MMMM YYYY | h:mm A"));
};

export const MAP_PROJECT_TYPE_TO_TITLE: Record<TaskType, string> = {
    detection: tr("Object detection"),
    classification: tr("Classification"),
    instance_segmentation: tr("Instance segmentation"),
};

export const getProjectTypeTitle = (task?: Task): string | undefined => {
    if (task === undefined) {
        return undefined;
    }

    return isMultiLabelClassificationTask(task)
        ? tr("Multi-label classification")
        : MAP_PROJECT_TYPE_TO_TITLE[task.task_type];
};
