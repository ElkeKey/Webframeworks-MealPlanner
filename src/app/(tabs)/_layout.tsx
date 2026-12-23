
import { NativeTabs } from 'expo-router/native-tabs';

export default function TabsLayout() {
  return (
    <NativeTabs
  tintColor="#6C4DF6"
  backgroundColor="#FFFFFF"
  shadowColor="#E8E6F4"
    >
      <NativeTabs.Trigger name="planner">
        <NativeTabs.Trigger.Label>Weekplanner</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="calendar"
          md="calendar_today"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="recipes">
        <NativeTabs.Trigger.Label>Recepten</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="book"
          md="menu_book"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="shopping">
        <NativeTabs.Trigger.Label>Boodschappen</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="cart"
          md="shopping_cart"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>Instellingen</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="gearshape"
          md="settings"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
