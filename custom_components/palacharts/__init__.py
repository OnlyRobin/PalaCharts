"""Optional PalaCharts Studio administration panel."""
from pathlib import Path
from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig

DOMAIN = "palacharts"
PANEL = "palacharts-studio"
URL = "/palacharts_studio_static"

async def async_setup(hass, config):
    return True

async def async_setup_entry(hass, entry):
    if not hass.data.get(DOMAIN):
        await hass.http.async_register_static_paths([
            StaticPathConfig(URL, str(Path(__file__).parent / "www"), False)
        ])
        hass.data[DOMAIN] = True
    await panel_custom.async_register_panel(
        hass, frontend_url_path=PANEL, webcomponent_name="palacharts-studio-panel",
        sidebar_title="PalaCharts", sidebar_icon="mdi:chart-line",
        module_url=f"{URL}/studio-panel.js?v=0.1.0-rc.15",
        require_admin=True, config_panel_domain=DOMAIN,
    )
    return True

async def async_unload_entry(hass, entry):
    frontend.async_remove_panel(hass, PANEL)
    return True
