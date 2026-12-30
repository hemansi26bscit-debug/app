import java.io.ByteArrayOutputStream;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.util.zip.CRC32;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import java.util.zip.ZipOutputStream;

public class FixApk {
    public static void main(String[] args) throws Exception {
        if (args.length != 3) {
            throw new IllegalArgumentException("Usage: FixApk <unsigned.apk> <classes.dex> <output.apk>");
        }
        String srcApk = args[0];
        String dexPath = args[1];
        String outApk = args[2];

        try (ZipInputStream zis = new ZipInputStream(new FileInputStream(srcApk));
             ZipOutputStream zos = new ZipOutputStream(new FileOutputStream(outApk))) {
            ZipEntry entry;
            while ((entry = zis.getNextEntry()) != null) {
                String cleanName = entry.getName().replace('\\', '/');
                if (cleanName.equals("classes.dex") || cleanName.startsWith("META-INF/")) {
                    continue;
                }
                byte[] data = readAllBytes(zis);
                boolean store = cleanName.equals("resources.arsc") || cleanName.equals("AndroidManifest.xml") ? cleanName.equals("resources.arsc") : false;
                writeEntry(zos, cleanName, data, store);
            }

            byte[] dexBytes;
            try (FileInputStream fis = new FileInputStream(dexPath)) {
                dexBytes = readAllBytes(fis);
            }
            writeEntry(zos, "classes.dex", dexBytes, false);
        }
    }

    private static void writeEntry(ZipOutputStream zos, String name, byte[] data, boolean store) throws Exception {
        ZipEntry out = new ZipEntry(name);
        if (store) {
            out.setMethod(ZipEntry.STORED);
            out.setSize(data.length);
            out.setCompressedSize(data.length);
            CRC32 crc = new CRC32();
            crc.update(data);
            out.setCrc(crc.getValue());
        } else {
            out.setMethod(ZipEntry.DEFLATED);
        }
        zos.putNextEntry(out);
        zos.write(data);
        zos.closeEntry();
    }

    private static byte[] readAllBytes(InputStream is) throws Exception {
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = is.read(buf)) != -1) {
            bos.write(buf, 0, n);
        }
        return bos.toByteArray();
    }
}
