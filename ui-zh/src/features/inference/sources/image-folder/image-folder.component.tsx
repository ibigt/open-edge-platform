import { tr } from '../../../../i18n/config';
// Copyright (C) 2025 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import type { ImagesFolderSourceConfig } from '@/api/types';
import { Flex, Switch, TextField } from '@geti-ui/ui';

type ImageFolderProps = {
    defaultState?: ImagesFolderSourceConfig;
};

export const ImageFolder = ({ defaultState }: ImageFolderProps) => {
    return (
        <Flex direction='column' gap='size-200'>
            <TextField isHidden label='id' name='id' defaultValue={defaultState?.id} />
            <TextField width={'100%'} label={tr("Name")} name='name' defaultValue={defaultState?.name} />

            <Flex direction='row' gap='size-200'>
                <TextField
                    isRequired
                    flex='1'
                    label={tr("Images folder path")}
                    name='images_folder_path'
                    defaultValue={defaultState?.images_folder_path}
                />
            </Flex>

            <Switch
                aria-label={tr("ignore existing images")}
                name='ignore_existing_images'
                defaultSelected={defaultState?.ignore_existing_images}
                key={defaultState?.ignore_existing_images ? 'true' : 'false'}
            >
                {tr("Ignore existing images")}
            </Switch>
        </Flex>
    );
};
