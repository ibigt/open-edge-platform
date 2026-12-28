import { language } from '../../i18n/config';
import classes from './projects-list.module.scss';

export const TrainingBadge = () => (
    <span className={classes.trainingTag}>{language === 'en' ? 'Training' : '训练中'}</span>
);
