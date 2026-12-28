// Copyright (C) 2025-2026 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import { useEffect, useState } from 'react';

import type { TrainingConfiguration } from '@/api/types';

import {
    useGetModelArchitectureTrainingConfiguration,
    useGetModelTrainingConfiguration,
} from '../../hooks/api/use-get-model-training-configuration.hook';

type useTrainingConfigurationProps = {
    modelArchitectureId: string | null;
    modelRevisionId: string | null;
};

export const useTrainingConfiguration = ({ modelArchitectureId, modelRevisionId }: useTrainingConfigurationProps) => {
    const modelArchitectureTrainingConfigurationQuery = useGetModelArchitectureTrainingConfiguration({
        modelArchitectureId,
        modelRevisionId,
    });

    const modelTrainingConfigurationQuery = useGetModelTrainingConfiguration(modelRevisionId);

    // A disabled query may still have cached data. Only seed the form from the selected source.
    const source = modelRevisionId === null
        ? modelArchitectureTrainingConfigurationQuery.data
        : modelTrainingConfigurationQuery.data;
    const [trainingConfiguration, setTrainingConfiguration] = useState<TrainingConfiguration | undefined>(source);

    useEffect(() => {
        setTrainingConfiguration(source);
    }, [source, modelArchitectureId, modelRevisionId]);

    return [source ? trainingConfiguration : undefined, setTrainingConfiguration, source] as const;
};
