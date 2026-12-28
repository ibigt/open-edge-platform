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
import { Close, Hotkeys as HotkeysIcon } from '@geti-ui/ui/icons';

import { HotkeysList } from './hotkeys-list.component';

import styles from './hotkeys.module.scss';

export const Hotkeys = () => {
    return (
        <DialogTrigger type={'popover'} hideArrow placement={'top'}>
            <TooltipTrigger>
                <ActionButton isQuiet aria-label={tr("Hotkeys")}>
                    <HotkeysIcon />
                </ActionButton>
                <Tooltip>{tr("Hotkeys")}</Tooltip>
            </TooltipTrigger>
            {(close) => (
                <Dialog UNSAFE_className={styles.hotkeysDialog}>
                    <Heading>
                        <Flex justifyContent={'space-between'} alignItems={'center'}>
                            <Text>{tr("Hotkeys")}</Text>
                            <ActionButton isQuiet onPress={close} aria-label={tr("Close hotkeys")}>
                                <Close />
                            </ActionButton>
                        </Flex>
                    </Heading>
                    <Divider size={'S'} />
                    <Content>
                        <HotkeysList />
                    </Content>
                </Dialog>
            )}
        </DialogTrigger>
    );
};
