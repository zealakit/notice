<script setup lang="ts">
import { Alert, toast } from "@zealakit/notice-vue";
</script>

<template>
  <section class="demo" aria-labelledby="h-vue">
    <h2 id="h-vue">Vue island</h2>
    <p>No region here: this island only calls toast().</p>
    <Alert.Root intent="warning">
      <Alert.Title>Vue Alert (server-rendered)</Alert.Title>
      <Alert.Description>Part of the Astro HTML, hydrated by Vue.</Alert.Description>
    </Alert.Root>
    <div class="row">
      <button type="button" @click="toast.success('Hello from Vue')">toast() from Vue</button>
    </div>
  </section>
</template>
