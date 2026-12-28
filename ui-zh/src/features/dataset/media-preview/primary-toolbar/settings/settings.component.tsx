import { tr } from '../../../../../i18n/config';
// Copyright (C) 2025 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import {
    ActionButton,
    Content,
    Dialog,
    DialogTrigger,
    Divider,
    Flex,
    Heading,
    Text,
    Tooltip,
    TooltipTrigger,
} from '@geti-ui/ui';
import { Adjustments, Close } from '@geti-ui/ui/icons';

import { CanvasSettings } from './canvas-settings.component';

import styles from './settings.module.scss';

export const Settings = () => {
    return (
        <DialogTrigger type={'popover'} hideArrow placement={'top'}>
            <TooltipTrigger>
                <ActionButton isQuiet aria-label={tr("Settings")}>
                    <Adjustments />
                </ActionButton>
                <Tooltip>{tr("Settings")}</Tooltip>
            </TooltipTrigger>
            {(close) => (
                <Dialog UNSAFE_className={styles.settingsDialog}>
                    <Heading>
                        <Flex justifyContent={'space-between'} alignItems={'center'}>
                            <Text>{tr("Settings")}</Text>
                            <ActionButton isQuiet onPress={close} aria-label={tr("Close settings")}>
                                <Close />
                            </ActionButton>
                        </Flex>
                    </Heading>
                    <Divider size={'S'} />
                    <Content>
                        <CanvasSettings />
                    </Content>
                </Dialog>
            )}
        </DialogTrigger>
    );
};
