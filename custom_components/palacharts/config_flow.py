"""Single-instance UI setup."""
from homeassistant import config_entries

class PalaChartsConfigFlow(config_entries.ConfigFlow, domain="palacharts"):
    VERSION = 1

    async def async_step_user(self, user_input=None):
        await self.async_set_unique_id("palacharts_studio")
        self._abort_if_unique_id_configured()
        if user_input is not None:
            return self.async_create_entry(title="PalaCharts Studio", data={})
        return self.async_show_form(step_id="user")
