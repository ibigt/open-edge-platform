import { tr } from '../../../../../../i18n/config';
// Copyright (C) 2025-2026 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import type { FilterByStatusKey } from '@/api/types';
import { DimensionValue, Item, Picker } from '@geti-ui/ui';
import { useDatasetFiltersSearchParams } from 'hooks/use-dataset-filters-search-params.hook';

const FILTER_BY_STATUS_OPTIONS: { name: string; key: FilterByStatusKey }[] = [
    { name: tr("All media"), key: 'all' },
    { name: tr("Media with annotations"), key: 'with_annotations' },
    { name: tr("Media with missing annotations"), key: 'missing_annotations' },
];

type FilterByStatusProps = {
    width?: DimensionValue;
};

export const FilterByStatus = ({ width }: FilterByStatusProps) => {
    const { annotationStatus, setAnnotationStatus } = useDatasetFiltersSearchParams();

    return (
        <Picker
            width={width}
            aria-label={tr("media status")}
            items={FILTER_BY_STATUS_OPTIONS}
            selectedKey={annotationStatus ?? FILTER_BY_STATUS_OPTIONS[0].key}
            onSelectionChange={(status) => setAnnotationStatus(status as FilterByStatusKey)}
        >
            {(item) => <Item>{item.name}</Item>}
        </Picker>
    );
};
