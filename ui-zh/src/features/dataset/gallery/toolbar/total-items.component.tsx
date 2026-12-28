import { tr } from '../../../../i18n/config';
// Copyright (C) 2025 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import { Divider, Flex, Text } from '@geti-ui/ui';
import { useDatasetMediaWithReviewStatus } from 'hooks/use-dataset-media-with-review-status.hook';

type TotalItemsProps = {
    totalSelectedElements: number;
};

const pluralRules = new Intl.PluralRules('en');

export const TotalItems = ({ totalSelectedElements }: TotalItemsProps) => {
    const { totalCount } = useDatasetMediaWithReviewStatus();

    if (totalCount === 0) {
        return null;
    }

    const hasSelectedElements = totalSelectedElements > 0;

    return (
        <Flex gap={'size-100'}>
            {hasSelectedElements && (
                <>
                    <Text>{tr("{0} selected", totalSelectedElements)}</Text>
                    <Divider orientation={'vertical'} size={'S'} />
                </>
            )}

            <Text>{tr("{0} media {1}", totalCount, pluralRules.select(totalCount) === 'one' ? 'item' : 'items')}</Text>
        </Flex>
    );
};
