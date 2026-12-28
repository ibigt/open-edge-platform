import { tr } from '../../../../../i18n/config';
// Copyright (C) 2025-2026 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import {
    ActionButton,
    Content,
    Dialog,
    DialogTrigger,
    Divider,
    Flex,
    Heading,
    Tooltip,
    TooltipTrigger,
} from '@geti-ui/ui';
import { Filter } from '@geti-ui/ui/icons';

import { DateFilter } from './date-filter/date-filter.component';
import { FilterBySubset } from './filter-by-subset/filter-by-subset.component';

export const MoreDatasetMediaFilters = () => {
    return (
        <DialogTrigger type={'popover'} placement={'bottom'}>
            <TooltipTrigger>
                <ActionButton isQuiet aria-label={tr("More filters")}>
                    <Filter />
                </ActionButton>
                <Tooltip>{tr("More filters")}</Tooltip>
            </TooltipTrigger>
            <Dialog size='S'>
                <Heading>{tr("More filters")}</Heading>
                <Divider />
                <Content>
                    <Flex direction='column' gap='size-300'>
                        <DateFilter />

                        <Divider size='M' />

                        <FilterBySubset />
                    </Flex>
                </Content>
            </Dialog>
        </DialogTrigger>
    );
};
