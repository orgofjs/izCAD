package com.izcad.viewer;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;

import android.content.Context;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.IOException;
import java.io.InputStream;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class PackagedAssetsTest {
    private final Context app = InstrumentationRegistry.getInstrumentation().getTargetContext();

    @Test
    public void launcherIconsResolveInTheInstalledApp() {
        assertEquals("com.izcad.viewer", app.getPackageName());
        assertNotNull(app.getDrawable(R.mipmap.ic_launcher));
        assertNotNull(app.getDrawable(R.mipmap.ic_launcher_round));
    }

    @Test
    public void noticesAreAvailableOffline() throws IOException {
        for (String name : new String[] {
                "licenses/LICENSE", "licenses/NOTICE.md", "licenses/THIRD_PARTY_LICENSES.md",
                "fonts/LICENSE-LIBERATION-SANS.txt"
        }) {
            try (InputStream stream = app.getAssets().open("public/" + name)) {
                assertTrue(name, stream.read() != -1);
            }
        }
    }
}
