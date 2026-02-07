<template>
  <div id="app">
    <div>
      <el-container>
        <el-header>
          <el-form ref="form" label-width="80px" size="mini">
            <el-form-item label="password">
              <el-input v-model="password"></el-input>
            </el-form-item>
          </el-form>
        </el-header>
        <el-container>
          <el-aside width="600px">
            <el-row>
              <el-button
                v-for="(item, index) in buttons"
                :key="index"
                @click="sideClick(item)"
                size="mini"
              >
                {{ item.text }}
              </el-button>
            </el-row>
          </el-aside>
          <el-main>
            <el-form ref="form" label-width="80px" size="mini">
              <el-form-item label="cmd">
                <el-input v-model="cmd"></el-input>
              </el-form-item>
              <el-form-item v-for="(item, index) in inputs" :label="item.label">
                <el-input v-model="item.content"></el-input>
              </el-form-item>
              <el-form-item>
                <el-button @click="submit()">submit</el-button>
              </el-form-item>
              <el-form-item label="result">
                <el-input type="textarea" v-model="result"></el-input>
              </el-form-item>
            </el-form>
          </el-main>
        </el-container>
      </el-container>
    </div>
  </div>
</template>

<script>
import axios from "axios";
export default {
  data() {
    return {
      buttons: [
        { text: "test", params: {} },
        { text: "test1", params: {} },
      ],
      inputs: [
        { label: "id", content: "content" },
        { label: "server", content: "" },
      ],
      result: "result",
      cmd: "",
      password: "",
    };
  },
  methods: {
    sideClick(item) {
      var text = item.text;
      var params = item.params;
      this.cmd = text;
      if (!params) {
        return;
      }
      this.inputs = [];
      for (var label of params) {
        this.inputs.push({ label: label, content: "" });
      }
    },
    submit() {
      var data = {
        password: this.password,
        cmd: this.cmd,
      };
      for (var input of this.inputs) {
        var k = input.label;
        var v = input.content;
        data[k] = v;
      }
      axios.post("/cmd", data).then((res) => {
        this.result = res.data;
      });
    },
  },
  created() {
    axios.post("/funcs", {}).then((res) => {
      this.buttons = [];
      this.inputs = [];
      var funcs = res.data;
      for (var func of funcs) {
        this.buttons.push({ text: func.id, params: func.params });
      }
    });
  },
};
</script>

<style>
#app {
  font-family: Helvetica, sans-serif;
  text-align: center;
}
</style>
