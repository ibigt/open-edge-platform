import { tr } from '../../../../i18n/config';
// Copyright (C) 2025 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import { AlertDialog, Text } from '@geti-ui/ui';

import { pluralizeItems } from '../../../../shared/util';

type AlertDialogContentProps = {
    itemsIds: string[];
    onPrimaryAction: () => void;
};

export const AlertDialogContent = ({ itemsIds, onPrimaryAction }: AlertDialogContentProps) => {
    return (
        <AlertDialog
            maxHeight={'size-6000'}
            title={tr("Delete Items")}
            variant='destructive'
            primaryActionLabel={tr("Confirm")}
            secondaryActionLabel={tr("Cancel")}
            onPrimaryAction={onPrimaryAction}
            autoFocusButton='primary'
        >
            <Text>{tr("Are you sure you want to delete {0} {1}?", itemsIds.length, pluralizeItems(itemsIds.length))}</Text>
        </AlertDialog>
    );
};
