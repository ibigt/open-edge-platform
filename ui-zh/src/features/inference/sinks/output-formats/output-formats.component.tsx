import { tr } from '../../../../i18n/config';
// Copyright (C) 2025 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import type { SinkOutputFormats } from '@/api/types';
import { Checkbox, CheckboxGroup } from '@geti-ui/ui';

import { OutputFormat } from '../utils';

import classes from './output-formats.module.scss';

type OutputFormatsProps = {
    config?: SinkOutputFormats;
};

export const OutputFormats = ({ config = [] }: OutputFormatsProps) => {
    return (
        <CheckboxGroup
            isRequired
            label={tr("Output Formats")}
            name='output_formats'
            defaultValue={config}
            UNSAFE_className={classes.itemList}
        >
            <Checkbox name='output_formats' value={OutputFormat.PREDICTIONS}>
                {tr("Predictions")}
            </Checkbox>
            <Checkbox name='output_formats' value={OutputFormat.IMAGE_ORIGINAL}>
                {tr("Image Original")}
            </Checkbox>
            <Checkbox name='output_formats' value={OutputFormat.IMAGE_WITH_PREDICTIONS}>
                {tr("Image with Predictions")}
            </Checkbox>
        </CheckboxGroup>
    );
};
