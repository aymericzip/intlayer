import { esmOptions } from '@utils/tsdown-config';
import { defineConfig, type UserConfig } from 'tsdown';

export default defineConfig([esmOptions as UserConfig]);
