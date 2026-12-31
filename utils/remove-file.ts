// Core
import fs from 'fs/promises';

// A missing file is not an error: on hosts with an ephemeral filesystem
// uploaded images can disappear after a restart or redeploy.
export const removeFile = async (filePath: string | null | undefined) => {
  if (!filePath) return;

  try {
    await fs.unlink(filePath);
  } catch (err) {
    if (err instanceof Error && 'code' in err && err.code === 'ENOENT') return;

    throw err;
  }
};
