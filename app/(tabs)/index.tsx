import { Text, TouchableOpacity, StatusBar, FlatList, View, Alert, TextInput } from 'react-native'
import useTheme from '@/hooks/useTheme'
import { createHomeStyles } from '@/assets/styles/home.styles';
import { LinearGradient } from "expo-linear-gradient"
import Header from '@/components/Header';
import TodoInput from '@/components/TodoInput';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import LoadningSpinner from '@/components/LoadningSpinner';
import { Doc, Id } from '@/convex/_generated/dataModel';
import { Ionicons } from '@expo/vector-icons';
import EmptyState from '@/components/EmptyState';
import { useState } from 'react';

type Todo = Doc<"todos">

const Index = () => {
    const { colors } = useTheme();

    const [editingId, setEditingId] = useState<Id<"todos"> | null>(null);
    const [editText, setEditText] = useState("");

    const homeStyles = createHomeStyles(colors);

    const todos = useQuery(api.todos.getTodos);

    const toggleTodo = useMutation(api.todos.toggleTodo)
    const deleteTodo = useMutation(api.todos.deleteTodo)
    const updateTodo = useMutation(api.todos.updateTodo)

    const isLoading = todos === undefined

    if (isLoading) return <LoadningSpinner />

    const handleToggleTodo = async (id: Id<"todos">) => {
        try {
            await toggleTodo({ id })
        } catch (error) {
            console.log("Error togglink todo", error);
            Alert.alert("Error", "Faild to toggle todo")
        }
    }

    const handleDeleteTodo = async (id: Id<"todos">) => {
        Alert.alert("Delete Todo", "Are you sure you want to delete this todo?", [
            { text: "Cencel", style: "cancel" },
            { text: "Delete", style: "destructive", onPress: () => deleteTodo({ id }) }
        ])
    }

    const handleEditTodo = (todo: Todo) => {
        setEditText(todo.text);
        setEditingId(todo._id)
    }

    const handleSaveEdit = async () => {
        if (editingId) {
            try {
                await updateTodo({ id: editingId, text: editText.trim() });
                setEditingId(null)
                setEditText("");
            } catch (error) {
                console.log("Error Edit todo", error);
                Alert.alert("Error", "Faild to Edit todo")
            }
        }

    }

    const handleCancelEdit = () => {
        setEditingId(null);
        setEditText("");
    }

    const renderTodoItem = ({ item }: { item: Todo }) => {
        const isEditing = editingId === item._id
        return (
            <View style={homeStyles.todoItemWrapper}>
                <LinearGradient colors={colors.gradients.surface} style={homeStyles.todoItem}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    <TouchableOpacity
                        style={homeStyles.checkbox}
                        activeOpacity={0.7}
                        onPress={() => handleToggleTodo(item._id)}
                    >

                        <LinearGradient
                            colors={item.isCompleted ? colors.gradients.success : colors.gradients.muted}
                            style={[
                                homeStyles.checkboxInner,
                                { borderColor: item.isCompleted ? "transparent" : colors.border },
                            ]}
                        >
                            {item.isCompleted && <Ionicons name='checkmark' size={18} color="#fff" />}
                        </LinearGradient>
                    </TouchableOpacity>

                    {isEditing ? (
                        <View style={homeStyles.editContainer}>
                            <TextInput
                                style={homeStyles.input}
                                placeholder='Edit your todo...'
                                value={editText}
                                onChangeText={setEditText}
                                autoFocus
                                multiline
                                placeholderTextColor={colors.textMuted}
                            />
                            <View style={homeStyles.editButton}>
                                <TouchableOpacity onPress={handleSaveEdit} activeOpacity={0.8}>
                                    <LinearGradient colors={colors.gradients.success} style={homeStyles.editButton}>
                                        <Ionicons name='checkmark' size={14} color="#fff" />
                                        <Text style={homeStyles.editButtonText}>Save</Text>
                                    </LinearGradient>
                                </TouchableOpacity>

                                <TouchableOpacity onPress={handleCancelEdit} activeOpacity={0.8}>
                                    <LinearGradient colors={colors.gradients.muted} style={homeStyles.editButton}>
                                        <Ionicons name='close' size={14} color="#fff" />
                                        <Text style={homeStyles.editButtonText}>Cancel</Text>
                                    </LinearGradient>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ) : (
                        <View style={homeStyles.todoTextContainer}>
                            <Text
                                style={[
                                    homeStyles.todoText,
                                    item.isCompleted && {
                                        textDecorationLine: "line-through",
                                        color: colors.textMuted,
                                        opacity: 0.6
                                    }
                                ]}
                            >
                                {item.text}
                            </Text>

                            <View style={homeStyles.todoActions}>
                                <TouchableOpacity onPress={() => handleEditTodo(item)} activeOpacity={0.8}>
                                    <LinearGradient colors={colors.gradients.warning} style={homeStyles.actionButton}>
                                        <Ionicons name='pencil' size={14} color="#fff" />
                                    </LinearGradient>
                                </TouchableOpacity>

                                <TouchableOpacity onPress={() => handleDeleteTodo(item._id)} activeOpacity={0.8}>
                                    <LinearGradient colors={colors.gradients.danger} style={homeStyles.actionButton}>
                                        <Ionicons name='trash' size={14} color="#fff" />
                                    </LinearGradient>
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}
                </LinearGradient>
            </View>
        )
    }

    return (<LinearGradient colors={colors.gradients.background} style={homeStyles.container}>
        <StatusBar barStyle={colors.statusBarStyle} />
        <SafeAreaView style={homeStyles.safeArea}>
            <Header />

            <TodoInput />

            <FlatList
                data={todos}
                renderItem={renderTodoItem}
                keyExtractor={(item) => item._id}
                style={homeStyles.todoList}
                contentContainerStyle={homeStyles.todoListContent}
                ListEmptyComponent={<EmptyState />}
                showsVerticalScrollIndicator={false}
            />
        </SafeAreaView>
    </LinearGradient>
    )
}

export default Index