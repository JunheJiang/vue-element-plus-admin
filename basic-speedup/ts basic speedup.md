# TypeScript 快速入门（对标 Java，全程类比）

TS = JavaScript + 静态类型，语法、思想大量借鉴 Java，有 Java 基础上手极快。

# 前置认知

- Java：编译型、强类型、面向对象、类 / 接口 / 泛型完整
- JS：动态弱类型，无原生类型约束
- TS = 给 JS 加上 Java 同款静态类型系统，最终编译成 JS 运行

## 一、环境准备（极简）

安装 Node.js（自带运行环境），再全局安装 TS 编译器。

### 安装 TypeScript

```bash
npm install -g typescript
```

### 编译 & 运行

#### 编译 .ts → .js

```bash
tsc 文件名.ts
```

#### 直接运行（需 ts-node）

```bash
npm install -g ts-node
ts-node 文件名.ts
```

## 二、基础数据类型（对标 Java 基本类型）

TS 是类型标注，变量必须 / 可选声明类型，和 Java 语法逻辑一致。

### 1. 基础类型对照表

| Java 类型  | TypeScript 类型 |               说明                |
| :--------: | :-------------: | :-------------------------------: |
| int / long |     number      |  数字（整数 + 小数统一一个类型）  |
|  boolean   |     boolean     |         布尔值 true/false         |
|   String   |     string      | 字符串，单 / 双引号、反引号都支持 |
|    char    |   无单独类型    |         字符直接用 string         |
|    void    |      void       |             无返回值              |
|    null    |      null       |               空值                |
|     无     |    undefined    |       变量未定义（JS 特有）       |

### 2. 变量声明 & 语法对比

**Java**

```java
// 完整写法
String name = "张三";
int age = 20;
boolean flag = true;

// Java 10+ 局部变量推断 var
var msg = "hello";
```

**TypeScript**

```typescript
// 1. 显式标注类型（推荐，同 Java）
let name: string = '张三'
let age: number = 20
let flag: boolean = true

// 2. 类型自动推断（TS 自动识别，可省略类型）
let msg = 'hello'

// 常量（对应 Java final）
const PI: number = 3.14
```

关键字区别：

- `let`：可变变量（Java 普通变量）
- `const`：常量（Java `final`）
- 不再用 `var`（老式 JS 语法，废弃）

## 三、数组 & 集合（对标 Java 数组 / List）

### 1. 数组

**Java**

```java
// 定长数组
String[] arr = new String[3];
int[] nums = {1,2,3};

// 动态集合 List
List<Integer> list = new ArrayList<>();
list.add(1);
```

**TypeScript**

两种写法，等价 Java 泛型数组：

```typescript
// 写法1：类型[] （常用）
let nums: number[] = [1, 2, 3]
let strArr: string[] = ['a', 'b']

// 写法2：Array<类型> （泛型写法，和 Java List<T> 一致）
let list: Array<number> = [1, 2, 3]

// 增删改（和 JS 一致）
nums.push(4)
```

### 2. 联合类型（TS 特色，Java 无）

一个变量允许多种类型：

```typescript
// 变量可以是 数字 或 字符串
let id: number | string
id = 100
id = 'id_100'
```

## 四、函数（对标 Java 方法）

核心规则：参数、返回值都可以标注类型，和 Java 方法完全对齐。

### 1. 普通函数

**Java**

```java
// 有参有返回
public static int add(int a, int b) {
    return a + b;
}

// 无返回值 void
public static void sayHello(String name) {
    System.out.println(name);
}
```

**TypeScript**

```typescript
// 语法：函数名(参数: 类型): 返回值类型
function add(a: number, b: number): number {
  return a + b
}

// void 无返回值
function sayHello(name: string): void {
  console.log(name)
}

// 箭头函数（TS/JS 常用，等价 Java Lambda）
const add2 = (a: number, b: number): number => a + b
```

### 2. 可选参数 / 默认参数（TS 扩展）

Java 需重载，TS 直接语法支持：

```typescript
// ? 代表参数可选
function fn(name: string, age?: number): void {}

// 默认值
function fn2(name: string, age: number = 18): void {}
```

## 五、接口 Interface（和 Java Interface 几乎一致）

用途：定义对象结构、契约，约束属性类型，前端最常用。

**Java**

```java
interface User {
    String getName();
    int getAge();
}
```

**TypeScript**

TS 接口主要用来描述对象形状（核心用法）：

```typescript
// 定义接口（契约）
interface User {
  name: string
  age: number
  // 可选属性
  gender?: string
}

// 实现接口：对象必须满足接口结构
let u: User = {
  name: '李四',
  age: 22
}
```

关键点：

- 接口只做类型约束，不写逻辑
- 对象少属性、类型不匹配，TS 直接报错（同 Java 接口校验）

## 六、类 Class（对标 Java 类，语法高度相似）

TS 类 = Java 类 + JS 类语法，封装、继承、修饰符完全对齐。

### 1. 基础类 + 成员修饰符

Java 修饰符：`public` / `private` / `protected`

TS 修饰符：完全一样，用法一致

**Java**

```java
class Person {
    private String name;
    public int age;

    // 构造方法
    public Person(String name, int age) {
        this.name = name;
        this.age = age;
    }

    public void say() {
        System.out.println(name);
    }
}
```

**TypeScript**

```typescript
class Person {
  // 私有属性（外部无法访问，同 Java private）
  private name: string
  // 公开属性
  public age: number

  // 构造函数（和 Java 构造方法一致）
  constructor(name: string, age: number) {
    this.name = name
    this.age = age
  }

  // 成员方法
  public say(): void {
    console.log(this.name)
  }
}

// 实例化
let p = new Person('王五', 25)
p.say()
```

**TS 语法糖（简化构造）**

不用单独声明属性，直接在构造参数加修饰符：

```typescript
class Person {
  constructor(
    private name: string,
    public age: number
  ) {}
}
```

### 2. 继承 extends（和 Java 完全一致）

**Java**

```java
class Student extends Person {
    private String stuId;
    public Student(String name, int age, String id) {
        super(name, age); // 调用父类构造
        this.stuId = id;
    }
}
```

**TypeScript**

```typescript
class Student extends Person {
  private stuId: string

  constructor(name: string, age: number, id: string) {
    super(name, age) // 必须调用 super()，同 Java
    this.stuId = id
  }
}
```

## 七、泛型 Generics（对标 Java 泛型）

思想、语法几乎一模一样，用于组件复用、类型通用。

**Java**

```java
// 泛型方法
public static <T> T getValue(T val) {
    return val;
}

// 泛型类
class Box<T> {
    private T data;
}
```

**TypeScript**

```typescript
// 泛型方法 <T>
function getValue<T>(val: T): T {
  return val
}

// 泛型类
class Box<T> {
  data: T
}

// 使用
let box = new Box<number>()
box.data = 100
```

## 八、核心差异（Java 开发者重点注意）

1. 编译目标不同
   - Java → 编译为字节码，运行在 JVM
   - TS → 编译为纯 JS，运行在浏览器 / Node.js
2. 类型系统
   - Java：静态强类型，运行时也有类型
   - TS：仅编译期类型，编译后类型全部擦除，运行时还是 JS 动态类型
3. 没有基本类型包装类
   - TS `number` 统一所有数字，不分 int/double
4. 接口能力更强
   - TS 接口可描述「对象、函数、数组」，Java 接口侧重方法契约
5. 没有异常体系
   - 不用 try-catch 处理受检异常，沿用 JS 异常机制

## 九、最简实战示例（整合所有知识点）

```typescript
// 1. 接口
interface Animal {
  name: string
  eat(): void
}

// 2. 类 + 实现接口
class Cat implements Animal {
  constructor(public name: string) {}

  eat(): void {
    console.log(`${this.name} 吃鱼`)
  }
}

// 3. 泛型函数
function createAnimal<T extends Animal>(inst: T): T {
  return inst
}

// 调用
let cat = createAnimal(new Cat('橘猫'))
cat.eat()
```

##
