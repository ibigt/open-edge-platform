import { tr } from '../../../../../i18n/config';
// Copyright (C) 2025 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import { $api } from '@/api';
import type { SourceConfig } from '@/api/types';

import classes from './settings-list.module.scss';

interface SettingsListProps {
    source: SourceConfig;
}

const CameraDeviceDisplay = ({ deviceId }: { deviceId: number }) => {
    const { data: cameraDevices = [], isLoading } = $api.useQuery('get', '/api/system/devices/camera');
    const device = cameraDevices.find(({ index }) => index === deviceId);

    if (isLoading) {
        return <span>{tr("Loading...")}</span>;
    }

    return (
        <ul className={classes.list}>
            <li>{tr("Device:")} {device ? device.name : tr("Unknown device (id: {0})", deviceId)}</li>
        </ul>
    );
};

export const SettingsList = ({ source }: SettingsListProps) => {
    if (source.source_type === 'images_folder') {
        return (
            <ul className={classes.list}>
                <li>{tr("Folder path:")} {source.images_folder_path}</li>
                <li>{tr("Ignore existing images:")} {source.ignore_existing_images ? tr("Yes") : tr("No")}</li>
            </ul>
        );
    }

    if (source.source_type === 'ip_camera') {
        return (
            <ul className={classes.list}>
                <li>{tr("Stream url:")} {source.stream_url}</li>
                <li>{tr("Auth required:")} {source.auth_required ? tr("Yes") : tr("No")}</li>
            </ul>
        );
    }

    if (source.source_type === 'video_file') {
        return (
            <ul className={classes.list}>
                <li>{tr("Video path:")} {source.video_path}</li>
            </ul>
        );
    }

    if (source.source_type === 'usb_camera') {
        return <CameraDeviceDisplay deviceId={source.device_id} />;
    }

    return <></>;
};
