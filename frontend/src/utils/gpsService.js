// Shared high-accuracy GPS acquisition & accuracy-aware helper for KisanVision

export function getAccuratePosition() {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('GPS is not supported by this browser or device.'));
      return;
    }

    const formatSuccess = (pos) => {
      const accuracy = Math.round(pos.coords.accuracy || 0);
      resolve({
        lat: Number(pos.coords.latitude.toFixed(6)),
        lon: Number(pos.coords.longitude.toFixed(6)),
        accuracyMeters: accuracy,
        isApproximate: accuracy > 1500, // >1.5 km usually means desktop Wi-Fi/IP geolocation
      });
    };

    const handleFinalError = (err) => {
      if (err?.code === 1) {
        reject(new Error('Location permission denied. Please allow location access in your browser/phone settings or enter your district manually.'));
      } else if (err?.code === 2) {
        reject(new Error('GPS signal unavailable right now. Please enable device Location/GPS or use Manual Search.'));
      } else if (err?.code === 3) {
        reject(new Error('GPS detection timed out. Move near an open sky or enter your village/district manually.'));
      } else {
        reject(new Error('Unable to detect GPS location. Please enter your village/district manually.'));
      }
    };

    // Pass 1: Fresh hardware GPS fix (no stale cache)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // If accuracy is poor (>3km), try one quick watch update for 2.5s in case GPS is still locking
        if ((pos.coords.accuracy || 0) > 3000) {
          let bestPos = pos;
          let settled = false;
          const finish = () => {
            if (settled) return;
            settled = true;
            if (watchId !== null) navigator.geolocation.clearWatch(watchId);
            formatSuccess(bestPos);
          };
          const timer = setTimeout(finish, 2500);
          const watchId = navigator.geolocation.watchPosition(
            (better) => {
              if ((better.coords.accuracy || Infinity) < (bestPos.coords.accuracy || Infinity)) {
                bestPos = better;
              }
              if ((better.coords.accuracy || Infinity) <= 150) {
                clearTimeout(timer);
                finish();
              }
            },
            () => {
              clearTimeout(timer);
              finish();
            },
            { enableHighAccuracy: true, maximumAge: 0, timeout: 2500 }
          );
        } else {
          formatSuccess(pos);
        }
      },
      (err) => {
        // Pass 2: If high-accuracy timed out or unavailable, retry standard network/GPS mode
        if (err?.code === 2 || err?.code === 3) {
          navigator.geolocation.getCurrentPosition(
            formatSuccess,
            handleFinalError,
            { enableHighAccuracy: false, maximumAge: 30000, timeout: 8000 }
          );
        } else {
          handleFinalError(err);
        }
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
    );
  });
}
