import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Button, Card, Icon } from '@rneui/themed';

const RNExample = () => {
    return (
        <View style={styles.container}>
            <Card>
                <Card.Title>React Native Elements</Card.Title>
                <Card.Divider />
                <View style={styles.content}>
                    <Icon name='heart' type='font-awesome' color='#f50' />
                    <Text style={styles.text}>
                        This component is built with proper React Native Elements!
                        It uses View, Text, and RNE Components.
                    </Text>
                    <Button
                        title="Mobile Native Button"
                        buttonStyle={styles.button}
                        onPress={() => alert('This works on Web & Mobile!')}
                    />
                </View>
            </Card>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: 20,
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
    },
    content: {
        alignItems: 'center',
        padding: 10,
    },
    text: {
        marginVertical: 15,
        fontSize: 16,
        textAlign: 'center',
        color: '#333',
    },
    button: {
        backgroundColor: '#2089dc',
        borderRadius: 20,
        paddingHorizontal: 30,
    }
});

export default RNExample;
