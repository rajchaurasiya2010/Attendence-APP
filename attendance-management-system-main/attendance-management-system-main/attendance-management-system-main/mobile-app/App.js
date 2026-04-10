import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';

const BASE_URL = 'http://192.168.1.100:5000/api';

const api = {
  async getAllEmployees() {
    const response = await fetch(`${BASE_URL}/employees`);
    return response.json();
  },
  async punchAttendance(data) {
    const response = await fetch(`${BASE_URL}/attendance/punch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return response.json();
  },
};

const EmployeeCard = ({ employee, onStatusChange, selectedStatus }) => {
  const statusOptions = ['Present', 'Absent', 'Late', 'Night'];
  
  return (
    <View style={styles.card}>
      <Text style={styles.name}>{employee.name}</Text>
      <Text style={styles.id}>ID: {employee.employee_id}</Text>
      <Text style={styles.department}>{employee.department}</Text>
      
      <View style={styles.statusContainer}>
        {statusOptions.map((status) => (
          <TouchableOpacity
            key={status}
            style={[
              styles.statusButton,
              selectedStatus === status && styles.selectedStatus
            ]}
            onPress={() => onStatusChange(employee.employee_id, status)}
          >
            <Text style={[
              styles.statusText,
              selectedStatus === status && styles.selectedStatusText
            ]}>
              {status}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const App = () => {
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(false);
  const selectedDate = new Date();

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      setLoading(true);
      const data = await api.getAllEmployees();
      setEmployees(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (employeeId, status) => {
    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      await api.punchAttendance({
        employee_id: employeeId,
        date: dateStr,
        status: status,
      });
      
      setAttendance(prev => ({
        ...prev,
        [employeeId]: status,
      }));
    } catch (error) {
      Alert.alert('Error', 'Failed to update attendance');
    }
  };

  const renderEmployee = ({ item }) => (
    <EmployeeCard
      employee={item}
      selectedStatus={attendance[item.employee_id]}
      onStatusChange={handleStatusChange}
    />
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Daily Attendance</Text>
        <Text style={styles.dateText}>
          {selectedDate.toLocaleDateString()}
        </Text>
      </View>

      <FlatList
        data={employees}
        renderItem={renderEmployee}
        keyExtractor={(item) => item.employee_id.toString()}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    paddingTop: 50,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  dateText: {
    fontSize: 16,
    color: '#666',
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 16,
    borderRadius: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  id: {
    fontSize: 14,
    color: '#666',
  },
  department: {
    fontSize: 14,
    color: '#888',
    marginBottom: 12,
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statusButton: {
    flex: 1,
    paddingVertical: 8,
    marginHorizontal: 2,
    borderRadius: 6,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
  },
  selectedStatus: {
    backgroundColor: '#007AFF',
  },
  statusText: {
    fontSize: 12,
    color: '#333',
  },
  selectedStatusText: {
    color: '#fff',
  },
});

export default App;