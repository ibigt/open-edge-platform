import { tr } from '../../i18n/config';
// Copyright (C) 2026 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import { AlertDialog, Button, DialogTrigger } from '@geti-ui/ui';
import { useDeleteStagedDataset } from 'hooks/api/staged-dataset.hook';

type DeleteStagedFileConfirmationProps = {
    stagedDatasetId: string;
    deleteEntry: () => void;
};

export const DeleteStagedFileConfirmation = ({ stagedDatasetId, deleteEntry }: DeleteStagedFileConfirmationProps) => {
    const deleteFileMutation = useDeleteStagedDataset({ stagedDatasetId, deleteEntry });

    const handleCancel = () => {
        deleteFileMutation.mutate();
    };

    return (
        <DialogTrigger>
            <Button variant='secondary' style='fill' aria-label={tr("delete import dataset status")}>
                {tr("Delete")}
            </Button>
            <AlertDialog
                title={tr("Delete Staged File")}
                variant='destructive'
                cancelLabel={tr("Cancel")}
                autoFocusButton='primary'
                primaryActionLabel={tr("Delete")}
                onPrimaryAction={handleCancel}
                isPrimaryActionDisabled={deleteFileMutation.isPending}
            >
                {tr("Are you sure you want to delete the dataset file \"{0}\"?", stagedDatasetId)}
            </AlertDialog>
        </DialogTrigger>
    );
};
