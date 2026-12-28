import { tr } from '../../../../../i18n/config';
// Copyright (C) 2025-2026 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import { $api } from '@/api';
import { useQueryClient } from '@tanstack/react-query';
import { useProjectIdentifier } from 'hooks/use-project-identifier.hook';
import { isEmpty, partition } from 'lodash-es';

import { toast } from '../../../../../components/toast/toast.component';
import { getQueryKey } from '../../../../../query-client/query-client';
import { filterOutEmptyLabels } from '../../../../../shared/annotator/labels';

export const useBulkAssignLabel = () => {
    const projectId = useProjectIdentifier();
    const queryClient = useQueryClient();
    const mutation = $api.useMutation('post', '/api/projects/{project_id}/dataset/media/{media_id}/annotations');

    const invalidateQueries = () => {
        queryClient.invalidateQueries({
            queryKey: getQueryKey([
                'get',
                '/api/projects/{project_id}/dataset/items',
                { params: { path: { project_id: projectId } } },
            ]),
        });
        queryClient.invalidateQueries({
            queryKey: getQueryKey([
                'get',
                '/api/projects/{project_id}/dataset/media',
                {
                    params: {
                        path: { project_id: projectId },
                    },
                },
            ]),
        });
    };

    const assignLabel = async (mediaId: string, labelIds: string[]) => {
        const labelsWithoutEmptyLabel = filterOutEmptyLabels(labelIds.map((id) => ({ id })));

        return mutation.mutateAsync({
            params: {
                path: {
                    project_id: projectId,
                    media_id: mediaId,
                },
            },
            body: {
                annotations: isEmpty(labelsWithoutEmptyLabel)
                    ? []
                    : [{ shape: { type: 'full_image' }, labels: labelsWithoutEmptyLabel }],
            },
        });
    };

    const bulkAssignLabel = async (mediaIds: string[], labelIds: string[]) => {
        const result = await Promise.allSettled(mediaIds.map((mediaId) => assignLabel(mediaId, labelIds)));

        const [successfulMediaItems, failedMediaItems] = partition(result, ({ status }) => status === 'fulfilled');

        if (failedMediaItems.length === 0) {
            toast({
                type: 'success',
                message: tr("Successfully assigned label(s) to all {0} image(s)", successfulMediaItems.length),
            });
        } else if (successfulMediaItems.length === 0) {
            toast({
                type: 'error',
                message: tr("Failed to assign label(s) to all {0} image(s)", failedMediaItems.length),
            });
        } else {
            toast({
                type: 'info',
                message:
                    tr("Assigned label(s) to {0} of {1} image(s)", successfulMediaItems.length, mediaIds.length) +
                    tr("({0} failed)", failedMediaItems.length),
            });
        }

        invalidateQueries();
    };

    return {
        mutate: bulkAssignLabel,
        isPending: mutation.isPending,
    };
};
