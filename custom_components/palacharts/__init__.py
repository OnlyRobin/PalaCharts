"""PalaCharts Studio and bundled dashboard card."""
import logging
from pathlib import Path
from urllib.parse import urlsplit
from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.components.lovelace import LOVELACE_DATA

DOMAIN = "palacharts"
PANEL = "palacharts-studio"
URL = "/palacharts_studio_static"
CARD_URL = f"{URL}/palacharts-card.js?v=0.1.0-rc.28"
_LOGGER = logging.getLogger(__name__)

async def async_setup(hass, config):
    return True

async def async_register_card(hass):
    """Register only our resource. Never remove unrelated or legacy entries."""
    lovelace = hass.data[LOVELACE_DATA]
    resources = lovelace.resources
    if lovelace.resource_mode != "storage":
        _LOGGER.warning("PalaCharts: YAML resource mode; add %s as a module", CARD_URL)
        return
    await resources.async_get_info()
    owned = [r for r in resources.async_items()
             if urlsplit(r.get("url", "")).path == f"{URL}/palacharts-card.js"]
    if owned:
        for resource in owned:
            if resource.get("url") != CARD_URL:
                await resources.async_update_item(resource["id"], {"url": CARD_URL})
    else:
        await resources.async_create_item({"url": CARD_URL, "res_type": "module"})

async def async_setup_entry(hass, entry):
    if not hass.data.get(DOMAIN):
        await hass.http.async_register_static_paths([
            StaticPathConfig(URL, str(Path(__file__).parent / "www"), False)
        ])
        hass.data[DOMAIN] = True
    await async_register_card(hass)
    await panel_custom.async_register_panel(
        hass, frontend_url_path=PANEL, webcomponent_name="palacharts-studio-panel",
        sidebar_title="PalaCharts", sidebar_icon="mdi:chart-line",
        module_url=f"{URL}/studio-panel.js?v=0.1.0-rc.28",
        require_admin=True, config_panel_domain=DOMAIN,
    )
    return True

async def async_unload_entry(hass, entry):
    frontend.async_remove_panel(hass, PANEL)
    # Keep the dashboard resource available while static routes remain registered.
    return True
