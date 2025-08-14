import React, { Component } from "react";
import {  StyleSheet, View, Pressable } from "react-native";
import { DefaultText } from "./text";

export default class button extends Component {
  render() {
    return (
      <Pressable>
        <View>
          <DefaultText></DefaultText>
        </View>
      </Pressable>
    );
  }
}

const styles = StyleSheet.create({});
