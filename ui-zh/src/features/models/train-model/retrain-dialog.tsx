import { Suspense } from 'react';
import { $api } from '@/api';
import type { Model } from '@/api/types';
import { AlertDialog, Loading, View } from '@geti-ui/ui';
import { useGetDatasetRevisions } from 'hooks/use-get-dataset-revisions.hook';
import { isTrainJob } from 'hooks/api/util';
import { language } from '../../../i18n/config';
import { useGetModelTrainingConfiguration, useGetModelArchitectureTrainingConfiguration } from '../hooks/api/use-get-model-training-configuration.hook';
import { TrainModelProvider } from './train-model-provider.component';
import { TrainModelDialog } from './train-model-dialog.component';

type Props = { model: Model; onClose: () => void };

const loading = <View padding="size-1200"><Loading mode="inline" /></View>;

export const RetrainDialog = ({ model, onClose }: Props) => {
    const saved = useGetModelTrainingConfiguration(model.id);
    const current = useGetModelArchitectureTrainingConfiguration({
        modelArchitectureId: model.architecture, modelRevisionId: null,
    });
    const revisions = useGetDatasetRevisions();
    const jobs = $api.useQuery('get', '/api/jobs');

    if (saved.isPending || current.isPending || revisions.isPending || jobs.isPending) return loading;
    if (!saved.data || !current.data || !revisions.data) {
        return <AlertDialog variant="error" title={model.name} onPrimaryAction={onClose}
            primaryActionLabel={language === 'en' ? 'Close' : '关闭'}>
            {language === 'en' ? 'Unable to load training settings. Try again.' : '无法读取训练配置或数据集版本，请稍后重试。'}
        </AlertDialog>;
    }

    // A null job input means "current dataset", even when training later created a snapshot.
    const job = jobs.data?.filter(isTrainJob).find(j => j.metadata.model.id === model.id);
    const datasetId = job ? job.metadata.model.dataset_revision_id : model.training_info?.dataset_revision_id;
    const device = model.training_info?.device ?? job?.metadata.device;
    const preset = {
        model,
        datasetId: datasetId ?? null,
        deviceKey: device ? (device.index == null ? device.type : device.type + '-' + device.index) : null,
        baseline: current.data,
    };

    return (
        <Suspense fallback={loading}>
            <TrainModelProvider preset={preset}>
                <TrainModelDialog onClose={onClose} />
            </TrainModelProvider>
        </Suspense>
    );
};
