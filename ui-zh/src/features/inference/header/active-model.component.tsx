import { tr } from '../../../i18n/config';
// Copyright (C) 2025 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import { useMemo } from 'react';

import { Item, Key, Picker } from '@geti-ui/ui';
import { usePatchPipeline } from 'hooks/api/pipeline.hook';
import { useProjectIdentifier } from 'hooks/use-project-identifier.hook';
import { isEmpty } from 'lodash-es';

import { useGetActiveModel } from '../../models/hooks/api/use-get-active-model.hook';
import { useGetSuccessfulModels } from '../../models/hooks/api/use-get-models.hook';
import { getAllModelsWithOpenVINOVariants, getModelIdentifierPayload } from '../../models/utils';

export const ActiveModel = ({stacked=false}:{stacked?:boolean}) => {
    const { data: models } = useGetSuccessfulModels();
    const activeModel = useGetActiveModel();
    const projectId = useProjectIdentifier();
    const updatePipeline = usePatchPipeline();

    const allModelsWithOpenVinoQuantizedModels = useMemo(() => getAllModelsWithOpenVINOVariants(models), [models]);

    const handleChange = (key: Key | null) => {
        if (key === null) {
            return;
        }

        const selectedModel = allModelsWithOpenVinoQuantizedModels.find((model) => model.modelVariantId === key);

        if (selectedModel === undefined) {
            return;
        }

        const body = getModelIdentifierPayload(selectedModel);

        updatePipeline.mutate({
            params: { path: { project_id: projectId } },
            body,
        });
    };

    if (isEmpty(allModelsWithOpenVinoQuantizedModels)) {
        return null;
    }

    return (
        <>
            <Picker
                aria-label={tr("active model")}
                label={tr("Model")}
                labelPosition={stacked?'top':'side'}
                items={allModelsWithOpenVinoQuantizedModels}
                onSelectionChange={handleChange}
                selectedKey={activeModel.model_variant_id ?? null}
                minWidth={0}
                width={stacked ? '100%' : 'clamp(240px, 28vw, 380px)'}
                menuWidth={stacked ? undefined : 'min(380px, calc(100vw - 80px))'}
            >
                {(item) => <Item key={item.modelVariantId}>{item.name}</Item>}
            </Picker>
        </>
    );
};
