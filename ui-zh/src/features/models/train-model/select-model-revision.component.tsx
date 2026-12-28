import { tr } from '../../../i18n/config';
// Copyright (C) 2026 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import { Content, ContextualHelp, Heading, Item, Picker } from '@geti-ui/ui';

import { useTrainModelState } from './train-model-provider.component';

export const SelectModelRevision = () => {
    const { modelRevisions, selectedModelRevisionId, onSelectModelRevisionId } = useTrainModelState();

    return (
        <Picker
            flex={1}
            items={modelRevisions}
            label={tr("Select input weights")}
            selectedKey={selectedModelRevisionId}
            onSelectionChange={(key) => onSelectModelRevisionId(String(key))}
            contextualHelp={
                <ContextualHelp variant={'info'} placement={'top'}>
                    <Heading>{tr("Selecting input weights")}</Heading>
                    <Content>
                        {(tr("Choose an existing model to continue fine-tuning, or select") + " ") +
                            (tr("\"Default pre-trained weights\" to fine-tune a new model starting from") + " ") +
                            tr("publicly available weights pre-trained on large public datasets.")}
                    </Content>
                </ContextualHelp>
            }
        >
            {(item) => <Item key={item.id}>{item.name}</Item>}
        </Picker>
    );
};
