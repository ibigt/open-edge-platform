// Copyright (C) 2025-2026 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import { API_BASE_URL } from '@/api';
import type { Model, ModelVariant } from '@/api/types';

const TRAINING_STATUS = {
    Failed: 'failed',
    InProgress: 'in_progress',
    Successful: 'successful',
} as const;

export const isFailedModel = (model: Pick<Model, 'training_info'>): boolean =>
    model.training_info?.status === TRAINING_STATUS.Failed;

export const isTrainingModel = (model: Pick<Model, 'training_info'>): boolean =>
    model.training_info?.status === TRAINING_STATUS.InProgress;

export const isSuccessfulModel = (model: Pick<Model, 'training_info'>): boolean =>
    model.training_info?.status === TRAINING_STATUS.Successful;

export const hasDeletedWeights = (model: Pick<Model, 'files_deleted'>): boolean => model.files_deleted;

export const getModelVariantBinaryUrl = (projectId: string, modelId: string, variantId: string): string =>
    `${API_BASE_URL}/api/projects/${projectId}/models/${modelId}/variants/${variantId}/binary`;

// Mirrors the Content-Disposition filename set by the backend for the endpoint above. The desktop app
// needs it up front to open the save dialog before the (potentially large) download starts.
export const getModelVariantBinaryFilename = (
    project: string,
    model: Pick<Model, 'id' | 'architecture'>,
    variant: Pick<ModelVariant, 'format' | 'precision'>
): string => {
    const clean = project.replace(/[\/\\:*?"<>|\p{Cc}]/gu, '_');
    const arch = model.architecture.toLowerCase().replace(/[^a-z0-9]+/g, '_')
        .replace(/^(?:object_detection|instance_segmentation|image_classification|classification|segmentation|detection)_/, '');
    const suffix = '-' + arch + '-' + model.id.slice(0, 8) + '-' + variant.format + '-' + variant.precision + '.zip';
    const encoder = new TextEncoder();
    let prefix = '';
    for (const ch of clean) {
        if (encoder.encode(prefix + ch + suffix).length > 255) break;
        prefix += ch;
    }
    return (prefix || 'Geti') + suffix;
};
