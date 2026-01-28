import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  StatusBar,
  Alert,
  Keyboard,
  ScrollView
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialIcons';

const TODAY = new Date().toLocaleDateString('en-US', { 
  weekday: 'long', 
  year: 'numeric', 
  month: 'long', 
  day: 'numeric' 
});

export default function App() {
  // Pre-loaded with YOUR tomorrow's goals
  const defaultTasks = [
    { 
      id: '1', 
      text: 'Wake Up Early (5:30 AM)', 
      completed: false,
      time: '05:30',
      priority: 'high',
      category: 'morning'
    },
    { 
      id: '2', 
      text: '100 Pushups & Prayer', 
      completed: false,
      time: '06:00',
      priority: 'high',
      category: 'morning'
    },
    { 
      id: '3', 
      text: 'Email Swazi (before 07:30)', 
      completed: false,
      time: '07:30',
      priority: 'high',
      category: 'morning'
    },
    { 
      id: '4', 
      text: 'Finish Rise Application', 
      completed: false,
      time: '09:00',
      priority: 'medium',
      category: 'work'
    },
    { 
      id: '5', 
      text: '1 Hour Udemy Digital Marketing Course', 
      completed: false,
      time: '11:00',
      priority: 'medium',
      category: 'learning'
    },
    { 
      id: '6', 
      text: 'Eat, Eat, Eat! (All meals)', 
      completed: false,
      time: '13:00',
      priority: 'medium',
      category: 'health'
    },
    { 
      id: '7', 
      text: 'Follow up on Goliath (if no response by midday)', 
      completed: false,
      time: '12:00',
      priority: 'low',
      category: 'work'
    },
  ];

  const [tasks, setTasks] = useState(defaultTasks);
  const [newTask, setNewTask] = useState('');
  const [newTaskTime, setNewTaskTime] = useState('12:00');
  const [showAddForm, setShowAddForm] = useState(false);
  const [motivationLevel, setMotivationLevel] = useState(100);
  const [streak, setStreak] = useState(0);

  // Load saved data on app start
  useEffect(() => {
    loadData();
  }, []);

  // Save data whenever tasks change
  useEffect(() => {
    saveData();
    updateMotivation();
  }, [tasks]);

  const loadData = async () => {
    try {
      const savedTasks = await AsyncStorage.getItem('@tasks');
      const savedStreak = await AsyncStorage.getItem('@streak');
      
      if (savedTasks) {
        setTasks(JSON.parse(savedTasks));
      }
      if (savedStreak) {
        setStreak(parseInt(savedStreak));
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const saveData = async () => {
    try {
      await AsyncStorage.setItem('@tasks', JSON.stringify(tasks));
      await AsyncStorage.setItem('@streak', streak.toString());
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  const updateMotivation = () => {
    const completed = tasks.filter(t => t.completed).length;
    const total = tasks.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 100;
    setMotivationLevel(percentage);
  };

  const addTask = () => {
    if (newTask.trim()) {
      const newTaskObj = {
        id: Date.now().toString(),
        text: newTask,
        completed: false,
        time: newTaskTime,
        priority: 'medium',
        category: 'extra',
        addedByUser: true
      };
      
      setTasks([...tasks, newTaskObj]);
      setNewTask('');
      setShowAddForm(false);
      
      Alert.alert(
        'Extra Task Added',
        'Added to your already impossible list.',
        [{ text: 'I know, I\'m crazy' }]
      );
    }
  };

  const completeTask = (id) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
    
    // Update streak if all tasks completed
    const allCompleted = tasks.every(t => t.id === id ? !t.completed : t.completed);
    if (allCompleted) {
      setStreak(streak + 1);
      Alert.alert('DAY COMPLETE!', `🔥 Streak: ${streak + 1} days\nYou actually did it. For once.`);
    }
  };

  const deleteTask = (id) => {
    const taskToDelete = tasks.find(t => t.id === id);
    if (taskToDelete?.addedByUser) {
      setTasks(tasks.filter(task => task.id !== id));
      Alert.alert('Task Removed', 'Taking the easy way out, huh?');
    } else {
      Alert.alert('Cannot Delete', 'This is one of your core tasks. No escaping.');
    }
  };

  const resetDay = () => {
    Alert.alert(
      'Reset Day?',
      'Wiping today clean. Are you running from the smoke?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Reset Everything', 
          style: 'destructive',
          onPress: () => {
            setTasks(defaultTasks.map(task => ({ ...task, completed: false })));
            if (streak > 0) {
              Alert.alert('STREAK BROKEN', `Back to 0. Was ${streak} days too much for you?`);
              setStreak(0);
            }
          }
        }
      ]
    );
  };

  const getCritique = () => {
    const incomplete = tasks.filter(t => !t.completed).length;
    
    if (incomplete === 0) {
      return "Unbelievable. You actually did it all. That's 24 behaviour right there.";
    }
    
    const critiques = [
      `${incomplete} tasks left. Pathetic.`,
      `Motivation at ${motivationLevel}%. Weak.`,
      'Your discipline is non-existent.',
      'Another day of disappointment.',
      'Is this the best you can do?',
      'Your future self hates current you.',
      'Zero progress. Maximum excuses.',
      'Sleeping feels better than winning, huh?',
      `${incomplete} failures today. Keep it up.`,
      'Productivity level: Nonexistent.'
    ];
    
    return critiques[Math.floor(Math.random() * critiques.length)];
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return '#ff4444';
      case 'medium': return '#ffaa00';
      case 'low': return '#44ff44';
      default: return '#cccccc';
    }
  };

  const getCategoryIcon = (category) => {
    switch(category) {
      case 'morning': return '☀️';
      case 'work': return '💼';
      case 'learning': return '📚';
      case 'health': return '💪';
      case 'extra': return '➕';
      default: return '📝';
    }
  };

  const renderTask = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.taskItem,
        { borderLeftColor: getPriorityColor(item.priority) },
        item.completed && styles.completedTask
      ]}
      onPress={() => completeTask(item.id)}
      onLongPress={() => deleteTask(item.id)}
      delayLongPress={1000}
    >
      <View style={styles.taskContent}>
        <View style={styles.taskHeader}>
          <Text style={styles.categoryIcon}>{getCategoryIcon(item.category)}</Text>
          <View style={styles.taskInfo}>
            <Text style={[styles.taskText, item.completed && styles.completedText]}>
              {item.text}
            </Text>
            <View style={styles.taskMeta}>
              <Text style={styles.taskTime}>⏰ {item.time}</Text>
              {item.addedByUser && <Text style={styles.userAdded}>➕ Added by you</Text>}
            </View>
          </View>
        </View>
        
        <View style={styles.taskStatus}>
          {item.completed ? (
            <Icon name="check-circle" size={24} color="#2ecc71" />
          ) : (
            <Icon name="radio-button-unchecked" size={24} color="#ff4444" />
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  const completedCount = tasks.filter(t => t.completed).length;
  const totalCount = tasks.length;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.dateContainer}>
          <Text style={styles.date}>{TODAY}</Text>
          <Text style={styles.appTitle}>NO EXCUSES TASK MASTER</Text>
        </View>
        
        {/* Stats Bar */}
        <View style={styles.statsBar}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{completedCount}/{totalCount}</Text>
            <Text style={styles.statLabel}>TASKS</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{streak} 🔥</Text>
            <Text style={styles.statLabel}>STREAK</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{motivationLevel}%</Text>
            <Text style={styles.statLabel}>MOTIVATION</Text>
          </View>
        </View>
      </View>

      {/* Daily Critique */}
      <View style={styles.critiqueBox}>
        <Text style={styles.critiqueIcon}>🎯</Text>
        <Text style={styles.critiqueText}>{getCritique()}</Text>
      </View>

      {/* Task List */}
      <FlatList
        data={tasks}
        renderItem={renderTask}
        keyExtractor={item => item.id}
        style={styles.taskList}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <Text style={styles.sectionTitle}>TODAY'S BATTLE PLAN</Text>
        }
      />

      {/* Add Task Form */}
      {showAddForm ? (
        <View style={styles.addForm}>
          <Text style={styles.formTitle}>ADD EXTRA TASK</Text>
          
          <TextInput
            style={styles.formInput}
            placeholder="What else are you trying to be great at?"
            placeholderTextColor="#888"
            value={newTask}
            onChangeText={setNewTask}
            multiline
          />
          
          <View style={styles.timeContainer}>
            <Text style={styles.timeLabel}>Time:</Text>
            <TextInput
              style={styles.timeInput}
              value={newTaskTime}
              onChangeText={setNewTaskTime}
              placeholder="HH:MM"
              keyboardType="numbers-and-punctuation"
            />
          </View>
          
          <View style={styles.formButtons}>
            <TouchableOpacity 
              style={[styles.formButton, styles.cancelButton]}
              onPress={() => setShowAddForm(false)}
            >
              <Text style={styles.formButtonText}>CANCEL</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.formButton, styles.saveButton]}
              onPress={addTask}
            >
              <Text style={styles.formButtonText}>ADD TASK</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.footerButton}
            onPress={() => setShowAddForm(true)}
          >
            <Icon name="add" size={20} color="#fff" />
            <Text style={styles.footerButtonText}>ADD EXTRA TASK</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.footerButton, styles.resetButton]}
            onPress={resetDay}
          >
            <Icon name="refresh" size={20} color="#fff" />
            <Text style={styles.footerButtonText}>RESET DAY</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    backgroundColor: '#000',
    paddingTop: 40,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  dateContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  date: {
    color: '#888',
    fontSize: 14,
    marginBottom: 5,
  },
  appTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  statsBar: {
    flexDirection: 'row',
    backgroundColor: '#111',
    marginHorizontal: 20,
    borderRadius: 10,
    paddingVertical: 15,
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#888',
    fontSize: 10,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#333',
  },
  critiqueBox: {
    backgroundColor: '#111',
    margin: 15,
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#333',
    flexDirection: 'row',
    alignItems: 'center',
  },
  critiqueIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  critiqueText: {
    color: '#ff6b6b',
    fontSize: 14,
    fontStyle: 'italic',
    flex: 1,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 15,
    marginLeft: 5,
  },
  taskList: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 15,
    paddingBottom: 20,
  },
  taskItem: {
    backgroundColor: '#1a1a1a',
    padding: 15,
    marginBottom: 10,
    borderRadius: 10,
    borderLeftWidth: 4,
  },
  completedTask: {
    opacity: 0.6,
    backgroundColor: '#1a2a1a',
  },
  taskContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskHeader: {
    flexDirection: 'row',
    flex: 1,
    alignItems: 'flex-start',
  },
  categoryIcon: {
    fontSize: 20,
    marginRight: 10,
    marginTop: 2,
  },
  taskInfo: {
    flex: 1,
  },
  taskText: {
    color: '#fff',
    fontSize: 16,
    lineHeight: 22,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#888',
  },
  taskMeta: {
    flexDirection: 'row',
    marginTop: 8,
    flexWrap: 'wrap',
  },
  taskTime: {
    color: '#aaa',
    fontSize: 12,
    backgroundColor: '#2a2a2a',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginRight: 8,
  },
  userAdded: {
    color: '#3498db',
    fontSize: 12,
    backgroundColor: '#1a2a3a',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  taskStatus: {
    marginLeft: 10,
  },
  addForm: {
    backgroundColor: '#111',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#222',
  },
  formTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  formInput: {
    backgroundColor: '#222',
    color: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 15,
    minHeight: 50,
    textAlignVertical: 'top',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  timeLabel: {
    color: '#fff',
    marginRight: 10,
  },
  timeInput: {
    backgroundColor: '#222',
    color: '#fff',
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#333',
    width: 80,
    textAlign: 'center',
  },
  formButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  formButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#666',
    marginRight: 10,
  },
  saveButton: {
    backgroundColor: '#2c3e50',
    marginLeft: 10,
  },
  formButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: '#111',
    borderTopWidth: 1,
    borderTopColor: '#222',
  },
  footerButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#2c3e50',
    padding: 15,
    borderRadius: 8,
    marginHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetButton: {
    backgroundColor: '#c0392b',
  },
  footerButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 8,
  },
});