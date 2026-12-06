
import supabase from '@/lib/supabase';
import { 
  View, 
  Text, 
  ScrollView, 
  StyleSheet,
  SafeAreaView
} from 'react-native';

const meals = [
  {
    category: 'Ontbijt',
    name: 'Havermout met banaan',
    time: '10 min',
    people: '2 pers'
  },
  {
    category: 'Lunch',
    name: 'Tonijnsalade',
    time: '15 min',
    people: '2 pers'
  },
  {
    category: 'Avondeten',
    name: 'Pasta met pesto',
    time: '30 min',
    people: '4 pers'
  }
];

const days = [
  { day: 'Ma', date: '20' },
  { day: 'Di', date: '21' },
  { day: 'Wo', date: '22' },
  { day: 'Do', date: '23' },
  { day: 'Vr', date: '24' },
  { day: 'Za', date: '25' },
  { day: 'Zo', date: '26' }
];

export default function Planner() {
  
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Weekplanner</Text>
          <Text style={styles.arrow}>›</Text>
        </View>

        {/* Week selector */}
        <View style={styles.weekSelector}>
          <View style={styles.activeWeek}>
            <Text style={styles.activeWeekText}>Week 1</Text>
          </View>

          <View style={styles.inactiveWeek}>
            <Text style={styles.inactiveWeekText}>Week 2</Text>
          </View>
        </View>

        {/* Date selector */}
        <View style={styles.dateSelector}>
          {days.map((day, index) => (
            <View
              key={day.day}
              style={[
                styles.day,
                index === 0 && styles.selectedDay
              ]}
            >
              <Text style={[
                styles.dayName,
                index === 0 && styles.selectedDayText
              ]}>
                {day.day}
              </Text>

              <Text style={[
                styles.dayNumber,
                index === 0 && styles.selectedDayText
              ]}>
                {day.date}
              </Text>
            </View>
          ))}
        </View>

        {/* Meal sections */}
        {meals.map((meal) => (
          <View key={meal.category} style={styles.mealSection}>
            <Text style={styles.category}>
              {meal.category}
            </Text>

            <View style={styles.mealCard}>
              <View style={styles.mealImage}>
                <Text style={styles.imagePlaceholder}>🍽️</Text>
              </View>

              <View style={styles.mealInfo}>
                <Text style={styles.mealName}>
                  {meal.name}
                </Text>

                <Text style={styles.mealDetails}>
                  {meal.time} · {meal.people}
                </Text>
              </View>

              <Text style={styles.cardArrow}>›</Text>
            </View>
          </View>
        ))}

        {/* Add meal button */}
        <View style={styles.addMealButton}>
          <Text style={styles.addMealText}>
            ＋  Voeg maaltijd toe
          </Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 20,
  },

  title: {
    fontSize: 23,
    fontWeight: '700',
    color: '#20243A',
  },

  arrow: {
    fontSize: 28,
    color: '#20243A',
  },

  weekSelector: {
    flexDirection: 'row',
    backgroundColor: '#F0F0F5',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },

  activeWeek: {
    flex: 1,
    backgroundColor: '#7047E8',
    borderRadius: 9,
    paddingVertical: 10,
    alignItems: 'center',
  },

  inactiveWeek: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },

  activeWeekText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  inactiveWeekText: {
    color: '#55596B',
    fontWeight: '500',
  },

  dateSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 22,
  },

  day: {
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 9,
    borderRadius: 10,
  },

  selectedDay: {
    backgroundColor: '#7047E8',
  },

  dayName: {
    fontSize: 11,
    color: '#777B8D',
    marginBottom: 5,
  },

  dayNumber: {
    fontSize: 13,
    fontWeight: '600',
    color: '#34384B',
  },

  selectedDayText: {
    color: '#FFFFFF',
  },

  mealSection: {
    marginBottom: 16,
  },

  category: {
    fontSize: 13,
    fontWeight: '600',
    color: '#34384B',
    marginBottom: 7,
  },

  mealCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E8EF',
    borderRadius: 12,
    padding: 10,
    elevation: 2,
    shadowColor: '#000000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },

  mealImage: {
    width: 55,
    height: 55,
    borderRadius: 8,
    backgroundColor: '#ECECF2',
    alignItems: 'center',
    justifyContent: 'center',
  },

  imagePlaceholder: {
    fontSize: 23,
  },

  mealInfo: {
    flex: 1,
    marginLeft: 12,
  },

  mealName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#303449',
    marginBottom: 5,
  },

  mealDetails: {
    fontSize: 11,
    color: '#85899A',
  },

  cardArrow: {
    fontSize: 23,
    color: '#85899A',
    marginHorizontal: 5,
  },

  addMealButton: {
    backgroundColor: '#F1F0F7',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 2,
    marginBottom: 24,
  },

  addMealText: {
    color: '#7047E8',
    fontSize: 13,
    fontWeight: '600',
  },
});
