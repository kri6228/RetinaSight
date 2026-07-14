"""Phase 1 retinal image preprocessing for RetinaSight.

This module reproduces the **exact** preprocessing pipeline implemented in
``notebooks/03_data_preprocessing.ipynb`` and applied to every image before
model training.  The public :func:`preprocess_image` function (and the thin
:class:`RetinaPreprocessor` wrapper) must be called on every raw retinal image
**before** passing it to :class:`~inference.RetinaSightPredictor`.

Pipeline (in order)
-------------------
1. Load image as RGB (OpenCV BGR → RGB conversion).
2. Crop black borders  – tolerance = 7.
3. Resize to 224 × 224 pixels using ``cv2.INTER_AREA`` interpolation.
4. Apply CLAHE contrast enhancement on the L-channel of LAB colour space
   (clipLimit = 2.0, tileGridSize = (8, 8)).

The processed image is returned as a **PIL RGB Image** which is directly
compatible with :meth:`~inference.RetinaSightPredictor.predict`.
"""

from __future__ import annotations

from pathlib import Path
from typing import Union

import cv2
import numpy as np
from PIL import Image, UnidentifiedImageError


# ---------------------------------------------------------------------------
# Public type alias
# ---------------------------------------------------------------------------

ImageInput = Union[str, Path, Image.Image]

# ---------------------------------------------------------------------------
# Phase 1 constants (must not be changed – they match the training pipeline)
# ---------------------------------------------------------------------------

IMG_SIZE: int = 224          # target width and height in pixels
_CROP_TOLERANCE: int = 7     # minimum pixel intensity to distinguish retina


# ---------------------------------------------------------------------------
# Low-level helpers (private – mirror the notebook functions exactly)
# ---------------------------------------------------------------------------

def _load_as_rgb_array(image: ImageInput) -> np.ndarray:
    """Load *image* as a uint8 HxWx3 NumPy array in RGB colour order.

    Accepts:
        * ``str`` or ``pathlib.Path`` – read with OpenCV (BGR → RGB).
        * ``PIL.Image.Image``         – converted to RGB, then to NumPy.

    Raises:
        TypeError:        If *image* is not a supported type.
        FileNotFoundError: If a file path does not exist.
        ValueError:       If the file is corrupted / unreadable.
    """
    if isinstance(image, Image.Image):
        return np.array(image.convert("RGB"), dtype=np.uint8)

    if isinstance(image, (str, Path)):
        image_path = Path(image).expanduser()
        if not image_path.is_file():
            raise FileNotFoundError(
                f"Raw image file was not found: {image_path}"
            )
        try:
            bgr = cv2.imread(str(image_path))
        except Exception as exc:
            raise ValueError(
                f"OpenCV could not read the image: {image_path}"
            ) from exc
        if bgr is None:
            raise ValueError(
                f"Raw image is unreadable or corrupted: {image_path}"
            )
        return cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)

    raise TypeError(
        "image must be a file path (str / pathlib.Path) or a PIL.Image.Image; "
        f"got {type(image).__name__!r}"
    )


def _crop_black_borders(image: np.ndarray, tolerance: int = _CROP_TOLERANCE) -> np.ndarray:
    """Remove black borders surrounding the retinal disc.

    Exact reproduction of ``crop_black_borders`` in Phase 1.

    Parameters
    ----------
    image:
        Input RGB image as a uint8 NumPy array.
    tolerance:
        Minimum pixel intensity (grayscale) to be considered part of the
        retinal region.  Phase 1 used ``tolerance=7``.

    Returns
    -------
    numpy.ndarray
        Cropped RGB image.  Unchanged if no black pixels are found.
    """
    gray = cv2.cvtColor(image, cv2.COLOR_RGB2GRAY)
    mask = gray > tolerance
    if mask.any():
        image = image[np.ix_(mask.any(axis=1), mask.any(axis=0))]
    return image


def _resize_image(image: np.ndarray, target_size: int = IMG_SIZE) -> np.ndarray:
    """Resize *image* to ``target_size × target_size`` using INTER_AREA.

    Exact reproduction of ``resize_image`` in Phase 1.

    Parameters
    ----------
    image:
        Input RGB image as a uint8 NumPy array.
    target_size:
        Target height and width in pixels.  Phase 1 used ``224``.

    Returns
    -------
    numpy.ndarray
        Resized RGB image.
    """
    return cv2.resize(
        image,
        (target_size, target_size),
        interpolation=cv2.INTER_AREA,
    )


def _apply_clahe(
    image: np.ndarray,
    clip_limit: float = 2.0,
    tile_grid_size: tuple[int, int] = (8, 8),
) -> np.ndarray:
    """Enhance local contrast using CLAHE on the L-channel of LAB colour space.

    Exact reproduction of ``apply_clahe`` in Phase 1.

    Parameters
    ----------
    image:
        Input RGB image as a uint8 NumPy array.
    clip_limit:
        CLAHE contrast-limiting threshold.  Phase 1 used ``2.0``.
    tile_grid_size:
        Grid size for adaptive histogram equalisation.  Phase 1 used ``(8, 8)``.

    Returns
    -------
    numpy.ndarray
        Contrast-enhanced RGB image.
    """
    # RGB → LAB
    lab = cv2.cvtColor(image, cv2.COLOR_RGB2LAB)
    l_channel, a_channel, b_channel = cv2.split(lab)

    # Apply CLAHE to the lightness channel only
    clahe = cv2.createCLAHE(clipLimit=clip_limit, tileGridSize=tile_grid_size)
    enhanced_l = clahe.apply(l_channel)

    # Merge and convert back to RGB
    enhanced_lab = cv2.merge((enhanced_l, a_channel, b_channel))
    enhanced_rgb = cv2.cvtColor(enhanced_lab, cv2.COLOR_LAB2RGB)
    return enhanced_rgb


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def preprocess_image(
    image: ImageInput,
    target_size: int = IMG_SIZE,
) -> Image.Image:
    """Apply the complete Phase 1 preprocessing pipeline to a raw retinal image.

    This function reproduces the four-step pipeline from
    ``notebooks/03_data_preprocessing.ipynb`` that was applied to every APTOS
    image before EfficientNet-B0 training.  The returned PIL image can be
    passed directly to :meth:`~inference.RetinaSightPredictor.predict`.

    Pipeline
    --------
    1. Load as RGB.
    2. Crop black borders (tolerance = 7).
    3. Resize to *target_size* × *target_size* with ``cv2.INTER_AREA``.
    4. CLAHE on L-channel (clipLimit = 2.0, tileGridSize = (8, 8)).

    Parameters
    ----------
    image:
        Raw retinal image.  Accepted types:

        * ``str`` – absolute or relative path to a PNG/JPEG/BMP file.
        * ``pathlib.Path`` – same as above.
        * ``PIL.Image.Image`` – any PIL image (mode is normalised to RGB
          internally).
    target_size:
        Output spatial dimension.  Must be ``224`` for the current
        EfficientNet-B0 checkpoint.  Change only if retraining.

    Returns
    -------
    PIL.Image.Image
        Preprocessed RGB PIL image of size (*target_size* × *target_size*).
        Ready to be consumed by :meth:`~inference.RetinaSightPredictor.predict`.

    Raises
    ------
    TypeError
        If *image* is not a ``str``, ``Path``, or ``PIL.Image.Image``.
    FileNotFoundError
        If *image* is a path that does not exist.
    ValueError
        If the file cannot be decoded (corrupted or not an image).
    """
    rgb_array = _load_as_rgb_array(image)
    rgb_array = _crop_black_borders(rgb_array)
    rgb_array = _resize_image(rgb_array, target_size)
    rgb_array = _apply_clahe(rgb_array)
    return Image.fromarray(rgb_array, mode="RGB")


# ---------------------------------------------------------------------------
# Class wrapper (convenience for dependency injection / backend)
# ---------------------------------------------------------------------------

class RetinaPreprocessor:
    """Stateless wrapper around :func:`preprocess_image`.

    This class exists for use cases where an object-oriented interface is
    preferred (e.g. injecting into a backend service).  It holds no mutable
    state; every call to :meth:`process` is equivalent to calling
    :func:`preprocess_image` directly.

    Parameters
    ----------
    target_size:
        Spatial output dimension (pixels).  Must match the training
        configuration (default ``224``).
    """

    def __init__(self, target_size: int = IMG_SIZE) -> None:
        if target_size != IMG_SIZE:
            import warnings
            warnings.warn(
                f"target_size={target_size} differs from the training size "
                f"({IMG_SIZE}).  Predictions will be unreliable unless the "
                "checkpoint was trained at this resolution.",
                UserWarning,
                stacklevel=2,
            )
        self.target_size = target_size

    def process(self, image: ImageInput) -> Image.Image:
        """Preprocess *image* and return a PIL RGB image.

        Delegates to :func:`preprocess_image`.  See that function for full
        parameter and error documentation.
        """
        return preprocess_image(image, target_size=self.target_size)

    def __repr__(self) -> str:
        return f"{self.__class__.__name__}(target_size={self.target_size})"
