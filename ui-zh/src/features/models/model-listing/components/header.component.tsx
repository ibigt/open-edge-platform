import { tr } from '../../../../i18n/config';
// Copyright (C) 2025 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import { Key, useMemo } from 'react';

import { ActionButton, Flex, Grid, Item, Menu, MenuTrigger, Picker } from '@geti-ui/ui';
import { MoreMenu } from '@geti-ui/ui/icons';
import { useProjectTask } from 'hooks/use-project-task.hook';

import { TrainModel } from '../../train-model/train-model.component';
import { useModelListing } from '../provider/model-listing-provider';
import type { GroupByMode, SortBy } from '../types';
import { ExpandableSearch } from './expandable-search/expandable-search.component';
import { getPerformanceColumnLabel } from './model-row/utils';

type MoreOptionsProps = {
    showFailedModels: boolean;
    onToggleShowFailedModels: () => void;
};
const MoreOptions = ({ showFailedModels, onToggleShowFailedModels }: MoreOptionsProps) => {
    const handleOptionsAction = (key: Key) => {
        switch (key) {
            case 'show-failed':
                onToggleShowFailedModels();
                break;
            default:
                break;
        }
    };

    return (
        <MenuTrigger>
            <ActionButton isQuiet aria-label={tr("Model listing options")}>
                <MoreMenu />
            </ActionButton>
            <Menu onAction={handleOptionsAction} aria-label={tr("Model listing options menu")}>
                <Item key={'show-failed'}>{showFailedModels ? tr("Hide failed models") : tr("Show failed models")}</Item>
            </Menu>
        </MenuTrigger>
    );
};

export const Header = () => {
    const {
        groupBy,
        sortBy,
        onGroupByChange,
        onSortChange,
        searchBy,
        onSearchChange,
        showFailedModels,
        onToggleShowFailedModels,
        groupedModels,
    } = useModelListing();
    const taskType = useProjectTask();
    const performanceMetricName = useMemo(() => {
        const models = groupedModels.flatMap((group) => group.models);

        return getPerformanceColumnLabel(models, taskType);
    }, [groupedModels, taskType]);

    return (
        <Grid columns={['auto auto 1fr auto']} gap={'size-100'} alignItems={'center'}>
            <Flex gap={'size-100'}>
                <Picker
                    placeholder={tr("Group by")}
                    width={'size-2400'}
                    aria-label={tr("Group models")}
                    selectedKey={groupBy}
                    onSelectionChange={(key) => onGroupByChange(key as GroupByMode)}
                >
                    <Item key='dataset'>{tr("Group by: Dataset")}</Item>
                    <Item key='architecture'>{tr("Group by: Architecture")}</Item>
                </Picker>
                <Picker
                    placeholder={tr("Sort by")}
                    width={'size-2000'}
                    aria-label={tr("Sort models")}
                    selectedKey={sortBy}
                    onSelectionChange={(key) => onSortChange(key as SortBy)}
                >
                    <Item key='name'>{tr("Sort: Name")}</Item>
                    <Item key='trained'>{tr("Sort: Trained")}</Item>
                    {groupBy === 'dataset' ? (
                        <Item key='architecture'>{tr("Sort: Architecture")}</Item>
                    ) : (
                        <Item key='dataset'>{tr("Sort: Dataset")}</Item>
                    )}
                    <Item key='device'>{tr("Sort: Device")}</Item>
                    <Item key='size'>{tr("Sort: Size")}</Item>
                    <Item key='score'>{tr("Sort: {0}", performanceMetricName)}</Item>
                </Picker>
            </Flex>

            <MoreOptions showFailedModels={showFailedModels} onToggleShowFailedModels={onToggleShowFailedModels} />

            <Flex marginStart={'auto'} gap={'size-100'}>
                <ExpandableSearch value={searchBy} onChange={onSearchChange} />
                <TrainModel />
            </Flex>
        </Grid>
    );
};
