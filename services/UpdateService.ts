import { Alert, Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const VERSION_URL = 'https://raw.githubusercontent.com/jeffersonRBatistaV/One-Push/main/version.json';
const SKIPPED_VERSIONS_KEY = '@skipped_versions';

interface VersionInfo {
  version: string;
  buildNumber: number;
  updateUrl: string;
  changelog: string;
  mandatory: boolean;
}

function compareVersions(current: string, latest: string): number {
  const currentParts = current.split('.').map(Number);
  const latestParts = latest.split('.').map(Number);

  for (let i = 0; i < Math.max(currentParts.length, latestParts.length); i++) {
    const currentPart = currentParts[i] || 0;
    const latestPart = latestParts[i] || 0;

    if (latestPart > currentPart) return 1;
    if (latestPart < currentPart) return -1;
  }
  return 0;
}

async function getSkippedVersions(): Promise<string[]> {
  try {
    const stored = await AsyncStorage.getItem(SKIPPED_VERSIONS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

async function addSkippedVersion(version: string): Promise<void> {
  const skipped = await getSkippedVersions();
  if (!skipped.includes(version)) {
    skipped.push(version);
    await AsyncStorage.setItem(SKIPPED_VERSIONS_KEY, JSON.stringify(skipped));
  }
}

async function fetchLatestVersion(): Promise<VersionInfo | null> {
  try {
    const response = await fetch(VERSION_URL, {
      cache: 'no-cache',
      headers: {
        'Cache-Control': 'no-cache',
      },
    });

    if (!response.ok) {
      console.log('[UpdateService] Failed to fetch version info');
      return null;
    }

    return await response.json();
  } catch (error) {
    console.log('[UpdateService] Error fetching version:', error);
    return null;
  }
}

export async function checkForUpdates(): Promise<void> {
  try {
    const currentVersion = Constants.expoConfig?.version || '1.0.0';
    const latestVersion = await fetchLatestVersion();

    if (!latestVersion) {
      console.log('[UpdateService] No version info available');
      return;
    }

    const comparison = compareVersions(currentVersion, latestVersion.version);

    if (comparison <= 0) {
      console.log('[UpdateService] App is up to date');
      return;
    }

    const skippedVersions = await getSkippedVersions();
    if (skippedVersions.includes(latestVersion.version)) {
      console.log('[UpdateService] Version skipped by user');
      return;
    }

    console.log(`[UpdateService] Update available: ${latestVersion.version}`);

    if (latestVersion.mandatory) {
      Alert.alert(
        'Actualización Obligatoria',
        `Una nueva versión ${latestVersion.version} está disponible y es necesaria para continuar.\n\n${latestVersion.changelog}`,
        [
          {
            text: 'Actualizar ahora',
            onPress: () => Linking.openURL(latestVersion.updateUrl),
          },
        ],
        { cancelable: false }
      );
    } else {
      Alert.alert(
        'Nueva Versión Disponible',
        `Una nueva versión ${latestVersion.version} está disponible.\n\n${latestVersion.changelog}`,
        [
          {
            text: 'Actualizar ahora',
            onPress: () => Linking.openURL(latestVersion.updateUrl),
          },
          {
            text: 'Recordar después',
            style: 'cancel',
          },
          {
            text: 'Omitir esta versión',
            onPress: () => addSkippedVersion(latestVersion.version),
            style: 'destructive',
          },
        ]
      );
    }
  } catch (error) {
    console.log('[UpdateService] Error checking for updates:', error);
  }
}
