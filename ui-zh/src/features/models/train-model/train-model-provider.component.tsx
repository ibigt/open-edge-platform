import { findGroupByKey, isParameter } from '../model-listing/model-training-parameters/utils';
import { isEnumStringParameter } from './advanced-settings/utils';
import { tr } from '../../../i18n/config';
// Copyright (C) 2025 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import { createContext, Dispatch, ReactNode, SetStateAction, use, useMemo, useState } from 'react';

import type {
    DatasetRevision,
    Model,
    ModelArchitectureWithPerformanceCategory,
    TrainingConfiguration,
    TrainingDevice,
} from '@/api/types';
import { useGetDatasetRevisions } from 'hooks/use-get-dataset-revisions.hook';

import { useGetTaskModelArchitectures } from '../hooks/api/use-get-model-architectures.hook';
import { useGetSuccessfulModels } from '../hooks/api/use-get-models.hook';
import { useGetTrainingDevices } from './api/use-get-training-devices';
import { useTimmModelSelection, type TimmModelSelection } from './hooks/use-timm-model-selection';
import { useTrainingConfiguration } from './hooks/use-training-configuration';
import { getDefaultTrainingDevice } from './select-training-device/utils';
import { isTimmModelArchitecture } from './timm-model-configuration/utils';

type DatasetRevisionWithValue = Pick<DatasetRevision, 'id' | 'name'> & { value: string | null };
type ModelRevisionWithValue = Pick<Model, 'id' | 'name' | 'architecture'> & { value: string | null };

export type TrainModelContextProps = TimmModelSelection & {
    retrainBaseline?: TrainingConfiguration;
    retrainName?: string;
    modelArchitectures: ModelArchitectureWithPerformanceCategory[];

    selectedModelArchitectureId: string | null;
    onSelectModelArchitectureId: (id: string | null) => void;

    /**
     * Architecture id that training is actually started with. Equal to the selected
     * architecture id, except for the synthetic timm card, where it resolves to the
     * concrete timm backbone id (or `null` while no backbone is resolved yet).
     */
    resolvedModelArchitectureId: string | null;

    trainingDevices: TrainingDevice[];
    selectedTrainingDevice: string | null;
    onSelectTrainingDevice: (deviceKey: string | null) => void;

    datasetRevisions: DatasetRevisionWithValue[];
    selectedDatasetRevisionId: string | null;
    onSelectDatasetRevisionId: (datasetRevision: string | null) => void;

    modelRevisions: ModelRevisionWithValue[];
    selectedModelRevisionId: string | null;
    onSelectModelRevisionId: (modelRevisionId: string | null) => void;

    isAdvancedSettingsMode: boolean;
    onToggleAdvancedSettingsMode: (isAdvancedSettingsMode: boolean) => void;

    trainingConfiguration: TrainingConfiguration | undefined;
    defaultTrainingConfiguration: TrainingConfiguration | undefined;
    onTrainingConfigurationChange: Dispatch<SetStateAction<TrainingConfiguration | undefined>>;

    showMoreModelArchitectures: boolean;
    onToggleShowMoreModelArchitectures: (showMore: boolean) => void;
};

const TrainModelContext = createContext<TrainModelContextProps | null>(null);

type TrainModelProviderProps = {
    children: ReactNode;
    preset?: { model: Model; datasetId: string | null; deviceKey: string | null; baseline: TrainingConfiguration };
};

const useDatasetRevisions = () => {
    const { data: datasetRevisions } = useGetDatasetRevisions();

    return {
        datasetRevisions: [
            { id: 'use-current-dataset-revision', name: tr("Use current dataset"), value: null },
            ...(datasetRevisions?.filter(r => !r.files_deleted).map(({ id, name }) => ({ id, name, value: String(id) })) ?? []),
        ],
    };
};

const DEFAULT_PRE_TRAINED_WEIGHTS = 'default-pre-trained-weights';
const useModelRevisions = () => {
    const { data: models } = useGetSuccessfulModels();

    return {
        modelRevisions: [
            { id: DEFAULT_PRE_TRAINED_WEIGHTS, name: tr("Default pre-trained weights"), architecture: '', value: null },
            ...(models?.map(({ id, name, architecture }) => ({ id, name, architecture, value: String(id) })) ?? []),
        ],
    };
};

const getModelRevisionsForArchitecture = (
    modelRevisions: ModelRevisionWithValue[],
    architectureId: string | null
): ModelRevisionWithValue[] => {
    return modelRevisions.filter((modelRevision) => {
        if (modelRevision.id === DEFAULT_PRE_TRAINED_WEIGHTS) {
            return true;
        }

        return modelRevision.architecture === architectureId;
    });
};

const getDefaultModelRevisionIdForArchitecture = (
    modelRevisions: ModelRevisionWithValue[],
    architectureId: string | null
): string | null => {
    const revisionsForArchitecture = getModelRevisionsForArchitecture(modelRevisions, architectureId);
    const firstRevision = revisionsForArchitecture.find(({ id }) => id !== DEFAULT_PRE_TRAINED_WEIGHTS);

    return firstRevision?.id ?? revisionsForArchitecture.at(0)?.id ?? null;
};

export const createTrainingDeviceKey = (trainingDevice: TrainingDevice): string => {
    if (trainingDevice.index == null) {
        return trainingDevice.type;
    }

    return `${trainingDevice.type}-${trainingDevice.index}`;
};

export const TrainModelProvider = ({ children, preset }: TrainModelProviderProps) => {
    const { modelArchitectures } = useGetTaskModelArchitectures();
    const { data: trainingDevices } = useGetTrainingDevices();
    const { datasetRevisions } = useDatasetRevisions();
    const { modelRevisions: allModelRevisions } = useModelRevisions();

    const [selectedModelArchitectureId, setSelectedModelArchitectureId] = useState<string | null>(
        modelArchitectures.find(a => a.id === preset?.model.architecture)?.id ?? null
    );

    const isTimmArchitectureSelected = isTimmModelArchitecture(selectedModelArchitectureId);
    const timmModelSelection = useTimmModelSelection(isTimmArchitectureSelected);

    const resolvedModelArchitectureId = isTimmArchitectureSelected
        ? (timmModelSelection.timmModelArchitecture?.id ?? null)
        : selectedModelArchitectureId;

    const [selectedTrainingDevice, setSelectedTrainingDevice] = useState<string | null>(() => {
        if (preset?.deviceKey) {
            return trainingDevices.some(d => createTrainingDeviceKey(d) === preset.deviceKey) ? preset.deviceKey : null;
        }
        const defaultDevice = getDefaultTrainingDevice(trainingDevices);
        return defaultDevice ? createTrainingDeviceKey(defaultDevice) : null;
    });
    const [selectedDatasetRevisionId, setSelectedDatasetRevisionId] = useState<string | null>(
        preset?.datasetId
            ? (datasetRevisions.find(r => r.id === preset.datasetId)?.id ?? null)
            : datasetRevisions.at(0)?.id ?? null
    );
    const [modelRevisionId, setModelRevisionId] = useState<string | null>(() =>
        preset ? (preset.model.parent_revision ?? DEFAULT_PRE_TRAINED_WEIGHTS)
            : getDefaultModelRevisionIdForArchitecture(allModelRevisions, selectedModelArchitectureId)
    );

    const [isAdvancedSettingsMode, setIsAdvancedSettingsMode] = useState<boolean>(false);

    const modelRevisions = useMemo(() => {
        return getModelRevisionsForArchitecture(allModelRevisions, resolvedModelArchitectureId);
    }, [allModelRevisions, resolvedModelArchitectureId]);

    // The resolved architecture also changes while the timm card stays selected, which can invalidate the selection
    const selectedModelRevisionId = modelRevisions.some(({ id }) => id === modelRevisionId)
        ? modelRevisionId
        : preset ? null : getDefaultModelRevisionIdForArchitecture(allModelRevisions, resolvedModelArchitectureId);

    const selectedModelRevision = modelRevisions.find((modelRevision) => modelRevision.id === selectedModelRevisionId);

    const restoring = preset && resolvedModelArchitectureId === preset.model.architecture;
    const [rawConfiguration, setTrainingConfiguration, defaultTrainingConfiguration] = useTrainingConfiguration({
        modelArchitectureId: resolvedModelArchitectureId,
        modelRevisionId: restoring ? preset.model.id : selectedModelRevision?.value ?? null,
    });

    const trainingConfiguration = useMemo(() => {
        if (!rawConfiguration) return undefined;
        const config = structuredClone(rawConfiguration);
        const precision = findGroupByKey(config.parameters, 'training')?.parameters.find(p => p.key === 'precision');
        if (isParameter(precision) && isEnumStringParameter(precision)) {
            const cpu = selectedTrainingDevice?.startsWith('cpu');
            const xpu = selectedTrainingDevice?.startsWith('xpu');
            const ultra = /yolo(11|12|26)/i.test(resolvedModelArchitectureId ?? '');
            precision.allowed_values = precision.allowed_values.filter(v =>
                v === 'FP32' || (!cpu && (v === 'BF16' ? !ultra : !xpu))
            );
            if (!precision.allowed_values.includes(precision.value)) precision.value = 'FP32';
            precision.default_value = precision.allowed_values[0];
        }
        return config;
    }, [rawConfiguration, selectedTrainingDevice, resolvedModelArchitectureId]);

    const [showMoreModelArchitectures, setShowMoreModelArchitectures] = useState<boolean>(Boolean(preset));

    const onSelectModelArchitectureId = (modelArchitectureId: string | null) => {
        if (preset && selectedModelArchitectureId === modelArchitectureId) return;
        setSelectedModelArchitectureId(modelArchitectureId);
        setModelRevisionId(getDefaultModelRevisionIdForArchitecture(allModelRevisions, modelArchitectureId));
    };

    return (
        <TrainModelContext
            value={{
                ...timmModelSelection,
                retrainName: preset?.model.name,
                retrainBaseline: restoring ? preset.baseline : undefined,

                modelArchitectures,

                selectedModelArchitectureId,
                onSelectModelArchitectureId,
                resolvedModelArchitectureId,

                trainingDevices,
                selectedTrainingDevice,
                onSelectTrainingDevice: setSelectedTrainingDevice,

                datasetRevisions,
                selectedDatasetRevisionId,
                onSelectDatasetRevisionId: setSelectedDatasetRevisionId,

                modelRevisions,
                selectedModelRevisionId,
                onSelectModelRevisionId: setModelRevisionId,

                isAdvancedSettingsMode,
                onToggleAdvancedSettingsMode: setIsAdvancedSettingsMode,

                showMoreModelArchitectures,
                onToggleShowMoreModelArchitectures: setShowMoreModelArchitectures,

                trainingConfiguration,
                defaultTrainingConfiguration,
                onTrainingConfigurationChange: setTrainingConfiguration,
            }}
        >
            {children}
        </TrainModelContext>
    );
};

export const useTrainModelState = () => {
    const context = use(TrainModelContext);

    if (context === null) {
        throw new Error('useTrainModel must be used within a TrainModelProvider');
    }

    return context;
};
