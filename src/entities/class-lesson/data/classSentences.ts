// Example sentences for the flashcards of the class words, one per line:
// "words of the sentence | pinyin | English". Words are separated by spaces; '+' joins the
// parts of a longer word when both are class words (不+是 is an example of 不是, 不 and 是).
// Pinyin by syllable, with the spoken readings of 一 and 不 and neutral tones, as in the
// radicals' examples. A word needs eight sentences (classExamples.test.ts); of more, the
// eight where it stands by itself, with the fewest words not taught yet, are used. The card
// shows a few of them at random.
export const classSentences = `
你 好 吗？|nǐ hǎo ma?|How are you?
我 很 好，你 呢？|wǒ hěn hǎo, nǐ ne?|I am fine, and you?
我 也 很 好。|wǒ yě hěn hǎo.|I am fine too.
你好！你 忙 吗？|nǐ hǎo! nǐ máng ma?|Hello! Are you busy?
你好，我 是 学生。|nǐ hǎo, wǒ shì xué sheng.|Hello, I am a student.
同学，你好！|tóng xué, nǐ hǎo!|Hello, classmate!
他 很 好，她 也 很 好。|tā hěn hǎo, tā yě hěn hǎo.|He is fine, and she is fine too.
他 好 吗？|tā hǎo ma?|How is he?
她 好 吗？|tā hǎo ma?|How is she?
我 很 忙，他 呢？|wǒ hěn máng, tā ne?|I am busy, and he?
我们 很 好，她 呢？|wǒ men hěn hǎo, tā ne?|We are fine, and she?
它 很 好。|tā hěn hǎo.|It is good.
它 是 我 的 猫。|tā shì wǒ de māo.|It is my cat.
我 很 喜欢 它。|wǒ hěn xǐ huan tā.|I like it very much.
我们 都 很 忙。|wǒ men dōu hěn máng.|We are all busy.
我们 是 朋友。|wǒ men shì péng you.|We are friends.
你们 好 吗？|nǐ men hǎo ma?|How are you all?
你们 忙 吗？|nǐ men máng ma?|Are you all busy?
我们 很 好，你们 呢？|wǒ men hěn hǎo, nǐ men ne?|We are fine, and you?
他们 也 很 好。|tā men yě hěn hǎo.|They are fine too.
他们 都 很 忙。|tā men dōu hěn máng.|They are all busy.
他们 是 学生。|tā men shì xué sheng.|They are students.
她们 很 好。|tā men hěn hǎo.|They are fine.
她们 都 是 老师。|tā men dōu shì lǎo shī.|They are all teachers.
她们 是 我 的 朋友。|tā men shì wǒ de péng you.|They are my friends.
它们 很 好。|tā men hěn hǎo.|They are good.
它们 都 是 我 的 狗。|tā men dōu shì wǒ de gǒu.|They are all my dogs.
它们 很 小。|tā men hěn xiǎo.|They are small.
我 不 忙。|wǒ bù máng.|I am not busy.
我 不 喝 咖啡。|wǒ bù hē kā fēi.|I do not drink coffee.
他们 都 不 忙。|tā men dōu bù máng.|None of them is busy.
爸爸 很 忙。|bà ba hěn máng.|Dad is busy.
爸爸 妈妈 都 好 吗？|bà ba mā ma dōu hǎo ma?|Are Mom and Dad both well?
我 爸爸 喝 咖啡。|wǒ bà ba hē kā fēi.|My dad drinks coffee.
妈妈 不 忙。|mā ma bù máng.|Mom is not busy.
妈妈 要 喝 水。|mā ma yào hē shuǐ.|Mom wants to drink water.
我 哥哥 很 忙。|wǒ gē ge hěn máng.|My older brother is busy.
哥哥 弟弟 都 喝 水。|gē ge dì di dōu hē shuǐ.|The older and the younger brother both drink water.
你 哥哥 好 吗？|nǐ gē ge hǎo ma?|How is your older brother?
弟弟 不 喝 咖啡。|dì di bù hē kā fēi.|My younger brother does not drink coffee.
我 弟弟 也 很 忙。|wǒ dì di yě hěn máng.|My younger brother is busy too.
你 朋友 忙 吗？|nǐ péng you máng ma?|Is your friend busy?
我 朋友 要 咖啡。|wǒ péng you yào kā fēi.|My friend wants coffee.
你 男+朋友 好 吗？|nǐ nán péng you hǎo ma?|How is your boyfriend?
她 男+朋友 很 忙。|tā nán péng you hěn máng.|Her boyfriend is busy.
我 男+朋友 要 喝 水。|wǒ nán péng you yào hē shuǐ.|My boyfriend wants to drink water.
我们 的 汉语 老师 是 男 的。|wǒ men de hàn yǔ lǎo shī shì nán de.|Our Chinese teacher is a man.
这 个 男 老师 很 好。|zhè gè nán lǎo shī hěn hǎo.|This male teacher is very good.
班 里 有 五 个 男 同学。|bān lǐ yǒu wǔ gè nán tóng xué.|There are five male classmates in the class.
你 要 水 吗？|nǐ yào shuǐ ma?|Do you want water?
您 好 吗？|nín hǎo ma?|How are you, sir?
您 是 老师 吗？|nín shì lǎo shī ma?|Are you a teacher?
您 要 喝 咖啡 吗？|nín yào hē kā fēi ma?|Would you like some coffee?
这 是 谁？|zhè shì shéi?|Who is this?
这 是 我 妈妈。|zhè shì wǒ mā ma.|This is my mom.
这 是 水。|zhè shì shuǐ.|This is water.
那 是 谁？|nà shì shéi?|Who is that?
那 是 我 奶奶。|nà shì wǒ nǎi nai.|That is my grandmother.
那 不+是 咖啡。|nà bú shì kā fēi.|That is not coffee.
他 不+是 老师。|tā bú shì lǎo shī.|He is not a teacher.
我 不+是 医生。|wǒ bú shì yī shēng.|I am not a doctor.
谁 是 陈 老师？|shéi shì chén lǎo shī?|Who is Teacher Chen?
你 是 哪 国 人？|nǐ shì nǎ guó rén?|What country are you from?
她 是 哪 国 人？|tā shì nǎ guó rén?|What country is she from?
陈 医生 是 哪 国 人？|chén yī shēng shì nǎ guó rén?|What country is Doctor Chen from?
老师 很 忙。|lǎo shī hěn máng.|The teacher is busy.
他 是 医生。|tā shì yī shēng.|He is a doctor.
医生 都 很 忙。|yī shēng dōu hěn máng.|Doctors are all busy.
我 学 外语。|wǒ xué wài yǔ.|I study a foreign language.
他 是 外语 老师。|tā shì wài yǔ lǎo shī.|He is a foreign language teacher.
你们 都 学 外语 吗？|nǐ men dōu xué wài yǔ ma?|Do you all study a foreign language?
弟弟 也 要 学 外语。|dì di yě yào xué wài yǔ.|My younger brother wants to study a foreign language too.
我 奶奶 是 中国+人。|wǒ nǎi nai shì zhōng guó rén.|My grandmother is Chinese.
奶奶 不 喝 咖啡。|nǎi nai bù hē kā fēi.|Grandma does not drink coffee.
她 是 我 外婆。|tā shì wǒ wài pó.|She is my grandmother on my mother's side.
外婆 很 好。|wài pó hěn hǎo.|Grandma is well.
我 外婆 是 农民。|wǒ wài pó shì nóng mín.|My grandmother is a farmer.
陈 老师，您 忙 吗？|chén lǎo shī, nín máng ma?|Teacher Chen, are you busy?
他 爸爸 是 工人。|tā bà ba shì gōng rén.|His dad is a worker.
工人 都 很 忙。|gōng rén dōu hěn máng.|The workers are all busy.
他们 不+是 工人。|tā men bú shì gōng rén.|They are not workers.
我 哥哥 是 商人。|wǒ gē ge shì shāng rén.|My older brother is a businessman.
那 是 一 个 日本 商人。|nà shì yí gè rì běn shāng rén.|That is a Japanese businessman.
商人 很 忙。|shāng rén hěn máng.|The merchant is busy.
我 妈妈 是 律师。|wǒ mā ma shì lǜ shī.|My mom is a lawyer.
您 是 律师 吗？|nín shì lǜ shī ma?|Are you a lawyer?
她 男+朋友 是 律师。|tā nán péng you shì lǜ shī.|Her boyfriend is a lawyer.
他 是 干部。|tā shì gàn bù.|He is an official.
这 是 我们 的 干部。|zhè shì wǒ men de gàn bù.|This is our official.
干部 也 很 忙。|gàn bù yě hěn máng.|The officials are busy too.
谁 是 厂长？|shéi shì chǎng zhǎng?|Who is the factory director?
厂长 不 忙。|chǎng zhǎng bù máng.|The factory director is not busy.
我 爸爸 是 厂长。|wǒ bà ba shì chǎng zhǎng.|My dad is a factory director.
他们 都 是 农民。|tā men dōu shì nóng mín.|They are all farmers.
农民 很 忙。|nóng mín hěn máng.|The farmers are busy.
我 爱 中国。|wǒ ài zhōng guó.|I love China.
我 在 中国 学习。|wǒ zài zhōng guó xué xí.|I study in China.
他 要 去 中国。|tā yào qù zhōng guó.|He is going to China.
他们 都 是 中国+人。|tā men dōu shì zhōng guó rén.|They are all Chinese.
你 是 中国+人 吗？|nǐ shì zhōng guó rén ma?|Are you Chinese?
他 住 在 英国。|tā zhù zài yīng guó.|He lives in the United Kingdom.
我 要 去 英国 学习。|wǒ yào qù yīng guó xué xí.|I am going to study in the United Kingdom.
英国 在 哪儿？|yīng guó zài nǎ ér?|Where is the United Kingdom?
他 是 英国+人。|tā shì yīng guó rén.|He is British.
我 同屋 是 英国+人。|wǒ tóng wū shì yīng guó rén.|My roommate is British.
她 不+是 英国+人。|tā bú shì yīng guó rén.|She is not British.
我 哥哥 在 德国 工作。|wǒ gē ge zài dé guó gōng zuò.|My older brother works in Germany.
他 喜欢 德国。|tā xǐ huan dé guó.|He likes Germany.
德国 很 漂亮。|dé guó hěn piào liang.|Germany is beautiful.
我 朋友 是 德国+人。|wǒ péng you shì dé guó rén.|My friend is German.
你们 都 是 德国+人 吗？|nǐ men dōu shì dé guó rén ma?|Are you all German?
那 个 德国+人 是 医生。|nà gè dé guó rén shì yī shēng.|That German is a doctor.
她 在 美国 学习。|tā zài měi guó xué xí.|She studies in the United States.
美国 很 大。|měi guó hěn dà.|The United States is big.
我 有 朋友 在 美国。|wǒ yǒu péng you zài měi guó.|I have friends in the United States.
他 是 美国+人。|tā shì měi guó rén.|He is American.
我们 不+是 美国+人。|wǒ men bú shì měi guó rén.|We are not American.
她 男+朋友 是 美国+人。|tā nán péng you shì měi guó rén.|Her boyfriend is American.
法国 的 面包 很 好吃。|fǎ guó de miàn bāo hěn hǎo chī.|French bread is delicious.
我 想 去 法国。|wǒ xiǎng qù fǎ guó.|I want to go to France.
她 住 在 法国。|tā zhù zài fǎ guó.|She lives in France.
她 是 法国+人。|tā shì fǎ guó rén.|She is French.
法国+人 爱 喝 咖啡。|fǎ guó rén ài hē kā fēi.|The French love drinking coffee.
您 是 法国+人 吗？|nín shì fǎ guó rén ma?|Are you French?
俄国 很 大。|é guó hěn dà.|Russia is big.
俄国 的 冬天 很 冷。|é guó de dōng tiān hěn lěng.|Russian winters are cold.
他 在 俄国 工作。|tā zài é guó gōng zuò.|He works in Russia.
他 是 俄国+人。|tā shì é guó rén.|He is Russian.
我 外婆 是 俄国+人。|wǒ wài pó shì é guó rén.|My grandmother is Russian.
那 个 俄国+人 会 说 汉语。|nà gè é guó rén huì shuō hàn yǔ.|That Russian can speak Chinese.
俄罗斯 在 中国 的 北边。|é luó sī zài zhōng guó de běi bian.|Russia is to the north of China.
俄罗斯 冬天 常 下雪。|é luó sī dōng tiān cháng xià xuě.|It often snows in Russia in winter.
他 妈妈 住 在 俄罗斯。|tā mā ma zhù zài é luó sī.|His mom lives in Russia.
她 是 俄罗斯+人。|tā shì é luó sī rén.|She is Russian.
你 是 俄罗斯+人 吗？|nǐ shì é luó sī rén ma?|Are you Russian?
我们 班 有 两 个 俄罗斯+人。|wǒ men bān yǒu liǎng gè é luó sī rén.|There are two Russians in our class.
日本 在 中国 的 东边。|rì běn zài zhōng guó de dōng bian.|Japan is to the east of China.
周末 我们 去 日本 玩。|zhōu mò wǒ men qù rì běn wán.|We are going to Japan for fun at the weekend.
我 老师 是 日本+人。|wǒ lǎo shī shì rì běn rén.|My teacher is Japanese.
他 不+是 日本+人。|tā bú shì rì běn rén.|He is not Japanese.
日本+人 爱 喝 茶。|rì běn rén ài hē chá.|The Japanese love drinking tea.
乌克兰 很 漂亮。|wū kè lán hěn piào liang.|Ukraine is beautiful.
我 奶奶 住 在 乌克兰。|wǒ nǎi nai zhù zài wū kè lán.|My grandmother lives in Ukraine.
你 去过 乌克兰 吗？|nǐ qù guo wū kè lán ma?|Have you been to Ukraine?
我 是 乌克兰+人。|wǒ shì wū kè lán rén.|I am Ukrainian.
她 爸爸 是 乌克兰+人。|tā bà ba shì wū kè lán rén.|Her dad is Ukrainian.
他们 都 是 乌克兰+人。|tā men dōu shì wū kè lán rén.|They are all Ukrainian.
这 是 什么 书？|zhè shì shén me shū?|What book is this?
这 是 我 的 汉语 书。|zhè shì wǒ de hàn yǔ shū.|This is my Chinese book.
书 在 哪儿？|shū zài nǎ ér?|Where is the book?
那 是 什么？|nà shì shén me?|What is that?
你 叫 什么 名字？|nǐ jiào shén me míng zi?|What is your name?
这 是 我 同屋。|zhè shì wǒ tóng wū.|This is my roommate.
我 同屋 在 宿舍 休息。|wǒ tóng wū zài sù shè xiū xi.|My roommate is resting in the dormitory.
他 是 我 同学。|tā shì wǒ tóng xué.|He is my classmate.
我 同学 在 图书馆。|wǒ tóng xué zài tú shū guǎn.|My classmate is in the library.
我 是 留学生。|wǒ shì liú xué shēng.|I am an international student.
留学生 都 学 汉语。|liú xué shēng dōu xué hàn yǔ.|The international students all study Chinese.
他 也 是 留学生 吗？|tā yě shì liú xué shēng ma?|Is he an international student too?
他 叫 什么？|tā jiào shén me?|What is he called?
这 个 用 汉语 叫 什么？|zhè gè yòng hàn yǔ jiào shén me?|What is this called in Chinese?
我 学 日语。|wǒ xué rì yǔ.|I study Japanese.
这 不+是 日语 书。|zhè bú shì rì yǔ shū.|This is not a Japanese book.
你 会 说 日语 吗？|nǐ huì shuō rì yǔ ma?|Can you speak Japanese?
他 是 英语 老师。|tā shì yīng yǔ lǎo shī.|He is an English teacher.
这 是 英语 词典。|zhè shì yīng yǔ cí diǎn.|This is an English dictionary.
我们 都 会 说 英语。|wǒ men dōu huì shuō yīng yǔ.|We can all speak English.
我 同屋 学 法语。|wǒ tóng wū xué fǎ yǔ.|My roommate studies French.
这 是 法语 杂志。|zhè shì fǎ yǔ zá zhì.|This is a French magazine.
法语 很 好听。|fǎ yǔ hěn hǎo tīng.|French sounds beautiful.
她 学 韩语。|tā xué hán yǔ.|She studies Korean.
那 是 韩语 课本。|nà shì hán yǔ kè běn.|That is a Korean textbook.
你 知道 韩语 老师 在 哪儿 吗？|nǐ zhī dào hán yǔ lǎo shī zài nǎ ér ma?|Do you know where the Korean teacher is?
这 是 谁 的 课本？|zhè shì shéi de kè běn?|Whose textbook is this?
我 的 课本 在 宿舍。|wǒ de kè běn zài sù shè.|My textbook is in the dormitory.
那 是 谁 的 词典？|nà shì shéi de cí diǎn?|Whose dictionary is that?
图书馆 有 汉语 词典。|tú shū guǎn yǒu hàn yǔ cí diǎn.|The library has Chinese dictionaries.
这 是 什么 杂志？|zhè shì shén me zá zhì?|What magazine is this?
这 本 杂志 是 谁 的？|zhè běn zá zhì shì shéi de?|Whose magazine is this?
这 是 什么 音乐？|zhè shì shén me yīn yuè?|What music is this?
这 是 音乐 杂志。|zhè shì yīn yuè zá zhì.|This is a music magazine.
我 喜欢 中国 音乐。|wǒ xǐ huan zhōng guó yīn yuè.|I like Chinese music.
那 本 书 是 我 的。|nà běn shū shì wǒ de.|That book is mine.
这 本 课本 很 好。|zhè běn kè běn hěn hǎo.|This textbook is good.
他 就是 陈 老师。|tā jiù shì chén lǎo shī.|He is none other than Teacher Chen.
这 就是 我们 学校。|zhè jiù shì wǒ men xué xiào.|This is our school right here.
左边 的 楼 就是 图书馆。|zuǒ bian de lóu jiù shì tú shū guǎn.|The building on the left is the library.
老师 在 学校。|lǎo shī zài xué xiào.|The teacher is at school.
你 在 哪儿？|nǐ zài nǎ ér?|Where are you?
宿舍 在 哪儿？|sù shè zài nǎ ér?|Where is the dormitory?
书 在 这儿。|shū zài zhè ér.|The book is here.
我 也 在 这儿 学习。|wǒ yě zài zhè ér xué xí.|I study here too.
这儿 不+是 图书馆。|zhè ér bú shì tú shū guǎn.|This is not the library here.
宿舍 在 那儿。|sù shè zài nà ér.|The dormitory is over there.
那儿 是 学校。|nà ér shì xué xiào.|Over there is the school.
他们 都 在 那儿。|tā men dōu zài nà ér.|They are all there.
请问，图书馆 在 哪儿？|qǐng wèn, tú shū guǎn zài nǎ ér?|Excuse me, where is the library?
教学+楼 在 北边。|jiào xué lóu zài běi bian.|The teaching building is on the north side.
这 是 教学+楼 吗？|zhè shì jiào xué lóu ma?|Is this the teaching building?
请问，哪 个 是 教学+楼？|qǐng wèn, nǎ gè shì jiào xué lóu?|Excuse me, which one is the teaching building?
学校 在 图书馆 的 北边。|xué xiào zài tú shū guǎn de běi bian.|The school is to the north of the library.
宿舍 在 学校 的 北边。|sù shè zài xué xiào de běi bian.|The dormitory is to the north of the school.
图书馆 在 左边。|tú shū guǎn zài zuǒ bian.|The library is on the left.
左边 是 我 同学。|zuǒ bian shì wǒ tóng xué.|On the left is my classmate.
右边 是 宿舍。|yòu bian shì sù shè.|On the right is the dormitory.
右边 的 书 是 谁 的？|yòu bian de shū shì shéi de?|Whose is the book on the right?
学校 在 右边。|xué xiào zài yòu bian.|The school is on the right.
我 不 知道。|wǒ bù zhī dào.|I do not know.
你 知道 他 是 谁 吗？|nǐ zhī dào tā shì shéi ma?|Do you know who he is?
我 知道 他 叫 什么。|wǒ zhī dào tā jiào shén me.|I know what his name is.
那 个 人 是 谁？|nà gè rén shì shéi?|Who is that person?
这 个 人 是 我 老师。|zhè gè rén shì wǒ lǎo shī.|This person is my teacher.
请问，您 是 陈 老师 吗？|qǐng wèn, nín shì chén lǎo shī ma?|Excuse me, are you Teacher Chen?
对不起，我 不 知道。|duì bu qǐ, wǒ bù zhī dào.|Sorry, I do not know.
对不起，我 很 忙。|duì bu qǐ, wǒ hěn máng.|Sorry, I am busy.
对不起，这 是 你 的 书 吗？|duì bu qǐ, zhè shì nǐ de shū ma?|Sorry, is this your book?
没关系，我 不 忙。|méi guān xi, wǒ bù máng.|It is all right, I am not busy.
没关系，我 也 不 知道。|méi guān xi, wǒ yě bù zhī dào.|It does not matter, I do not know either.
没关系，你 休息 吧。|méi guān xi, nǐ xiū xi ba.|It does not matter, have a rest.
不用谢，再见！|bú yòng xiè, zài jiàn!|You are welcome, goodbye!
不用谢，我们 是 同学。|bú yòng xiè, wǒ men shì tóng xué.|You are welcome, we are classmates.
不用谢，图书馆 就 在 那儿。|bú yòng xiè, tú shū guǎn jiù zài nà ér.|You are welcome, the library is right there.
你 不用 学 日语。|nǐ bú yòng xué rì yǔ.|You do not need to study Japanese.
今天 不用 去 学校。|jīn tiān bú yòng qù xué xiào.|There is no need to go to school today.
不用，我 不 累。|bú yòng, wǒ bú lèi.|No need, I am not tired.
我 很 累。|wǒ hěn lèi.|I am tired.
你 累 吗？休息 吧。|nǐ lèi ma? xiū xi ba.|Are you tired? Have a rest.
我 要 休息。|wǒ yào xiū xi.|I want to rest.
北 在 哪儿？|běi zài nǎ ér?|Where is north?
左边 是 西，右边 是 东。|zuǒ bian shì xī, yòu bian shì dōng.|West is on the left, east is on the right.
这儿 是 南，那儿 是 北。|zhè ér shì nán, nà ér shì běi.|South is here, north is there.
往 北 走，不要 往 南 走。|wǎng běi zǒu, bú yào wǎng nán zǒu.|Go north, do not go south.
往 东 走，不要 往 西 走。|wǎng dōng zǒu, bú yào wǎng xī zǒu.|Go east, do not go west.
这 四 个 字 是 东、南、西、北。|zhè sì gè zì shì dōng, nán, xī, běi.|These four characters are east, south, west and north.
图书馆 在 学校 的 东北。|tú shū guǎn zài xué xiào de dōng běi.|The library is in the northeast of the school.
他 是 东北 人。|tā shì dōng běi rén.|He is from the Northeast.
东北 的 冬天 很 冷。|dōng běi de dōng tiān hěn lěng.|Winters in the Northeast are cold.
宿舍 在 学校 的 东南。|sù shè zài xué xiào de dōng nán.|The dormitory is in the southeast of the school.
公园 在 东南。|gōng yuán zài dōng nán.|The park is in the southeast.
上海 在 中国 的 东南。|shàng hǎi zài zhōng guó de dōng nán.|Shanghai is in the southeast of China.
教学+楼 在 学校 的 西北。|jiào xué lóu zài xué xiào de xī běi.|The teaching building is in the northwest of the school.
她 在 西北 工作。|tā zài xī běi gōng zuò.|She works in the Northwest.
我 没 去过 西北。|wǒ méi qù guo xī běi.|I have not been to the Northwest.
图书馆 在 西南，不 在 东南。|tú shū guǎn zài xī nán, bú zài dōng nán.|The library is in the southwest, not in the southeast.
西南 的 天气 很 好。|xī nán de tiān qì hěn hǎo.|The weather in the Southwest is good.
他 住 在 中国 西南。|tā zhù zài zhōng guó xī nán.|He lives in the southwest of China.
我 有 一 个 哥哥。|wǒ yǒu yí gè gē ge.|I have one older brother.
你 有 笔 吗？|nǐ yǒu bǐ ma?|Do you have a pen?
我 有 汉语 词典。|wǒ yǒu hàn yǔ cí diǎn.|I have a Chinese dictionary.
我 没有 笔。|wǒ méi yǒu bǐ.|I do not have a pen.
他 没有 弟弟。|tā méi yǒu dì di.|He does not have a younger brother.
这儿 没有 图书馆。|zhè ér méi yǒu tú shū guǎn.|There is no library here.
我 要 买 书。|wǒ yào mǎi shū.|I want to buy a book.
你 买 什么？|nǐ mǎi shén me?|What are you buying?
妈妈 买 咖啡。|mā ma mǎi kā fēi.|Mom is buying coffee.
这儿 卖 咖啡 吗？|zhè ér mài kā fēi ma?|Do they sell coffee here?
他 卖 书，我 买 书。|tā mài shū, wǒ mǎi shū.|He sells books, I buy books.
那儿 卖 什么？|nà ér mài shén me?|What do they sell there?
我 爱 妈妈。|wǒ ài mā ma.|I love my mom.
爸爸 爱 喝 咖啡。|bà ba ài hē kā fēi.|Dad loves drinking coffee.
我 喜欢 学 汉语。|wǒ xǐ huan xué hàn yǔ.|I like studying Chinese.
你 喜欢 什么 音乐？|nǐ xǐ huan shén me yīn yuè?|What music do you like?
你 住 在 哪里？|nǐ zhù zài nǎ lǐ?|Where do you live?
我 住 在 宿舍。|wǒ zhù zài sù shè.|I live in the dormitory.
奶奶 住 在 中国。|nǎi nai zhù zài zhōng guó.|Grandma lives in China.
你 在 哪里 工作？|nǐ zài nǎ lǐ gōng zuò?|Where do you work?
你 的 笔 在 哪里？|nǐ de bǐ zài nǎ lǐ?|Where is your pen?
这 是 谁 的 笔？|zhè shì shéi de bǐ?|Whose pen is this?
我 不 知道 他 的 名字。|wǒ bù zhī dào tā de míng zi.|I do not know his name.
这 个 名字 很 好听。|zhè gè míng zi hěn hǎo tīng.|This name sounds nice.
你 在 做 什么？|nǐ zài zuò shén me?|What are you doing?
他 做 什么 工作？|tā zuò shén me gōng zuò?|What work does he do?
我 在 做 作业。|wǒ zài zuò zuò yè.|I am doing my homework.
爸爸 在 学校 工作。|bà ba zài xué xiào gōng zuò.|Dad works at a school.
你 的 职业 是 什么？|nǐ de zhí yè shì shén me?|What is your profession?
我 喜欢 我 的 职业。|wǒ xǐ huan wǒ de zhí yè.|I like my profession.
老师 是 很 好 的 职业。|lǎo shī shì hěn hǎo de zhí yè.|Teaching is a good profession.
学生 在 图书馆。|xué sheng zài tú shū guǎn.|The students are in the library.
护士 很 累。|hù shi hěn lèi.|The nurse is tired.
她 是 护士。|tā shì hù shi.|She is a nurse.
我 妈妈 不+是 护士，是 医生。|wǒ mā ma bú shì hù shi, shì yī shēng.|My mom is not a nurse, she is a doctor.
大夫 在 哪儿？|dài fu zài nǎ ér?|Where is the doctor?
他 爸爸 是 大夫。|tā bà ba shì dài fu.|His dad is a doctor.
大夫，我 没关系 吧？|dài fu, wǒ méi guān xi ba?|Doctor, am I all right?
他 是 军人。|tā shì jūn rén.|He is a soldier.
军人 很 累。|jūn rén hěn lèi.|The soldiers are tired.
她 男+朋友 是 军人 吗？|tā nán péng you shì jūn rén ma?|Is her boyfriend a soldier?
我 哥哥 是 飞行员。|wǒ gē ge shì fēi xíng yuán.|My older brother is a pilot.
飞行员 在 休息。|fēi xíng yuán zài xiū xi.|The pilot is resting.
弟弟 想 做 飞行员。|dì di xiǎng zuò fēi xíng yuán.|My younger brother wants to be a pilot.
我 喜欢 这 个 演员。|wǒ xǐ huan zhè gè yǎn yuán.|I like this actor.
她 是 中国 演员。|tā shì zhōng guó yǎn yuán.|She is a Chinese actress.
那 个 演员 叫 什么 名字？|nà gè yǎn yuán jiào shén me míng zi?|What is that actor's name?
他 是 大 明星。|tā shì dà míng xīng.|He is a big star.
你 喜欢 哪 个 明星？|nǐ xǐ huan nǎ gè míng xīng?|Which star do you like?
明星 也 很 累。|míng xīng yě hěn lèi.|Stars get tired too.
音乐家 爱 音乐。|yīn yuè jiā ài yīn yuè.|Musicians love music.
她 妈妈 是 音乐家。|tā mā ma shì yīn yuè jiā.|Her mom is a musician.
这 个 音乐家 很 有名。|zhè gè yīn yuè jiā hěn yǒu míng.|This musician is famous.
农夫 很 累。|nóng fū hěn lèi.|The farmer is tired.
那 个 农夫 卖 水果。|nà gè nóng fū mài shuǐ guǒ.|That farmer sells fruit.
农夫 有 一 个 弟弟。|nóng fū yǒu yí gè dì di.|The farmer has a younger brother.
服务员，我 要 水。|fú wù yuán, wǒ yào shuǐ.|Waiter, I would like some water.
她 是 这儿 的 服务员。|tā shì zhè ér de fú wù yuán.|She is a waitress here.
服务员 都 很 忙。|fú wù yuán dōu hěn máng.|The waiters are all busy.
他 是 拳击手。|tā shì quán jī shǒu.|He is a boxer.
这 个 拳击手 很 累。|zhè gè quán jī shǒu hěn lèi.|This boxer is tired.
我 不 知道 那 个 拳击手 的 名字。|wǒ bù zhī dào nà gè quán jī shǒu de míng zi.|I do not know that boxer's name.
厨师 在 做+饭。|chú shī zài zuò fàn.|The cook is making a meal.
我 爸爸 是 厨师。|wǒ bà ba shì chú shī.|My dad is a cook.
那 个 厨师 是 法国+人。|nà gè chú shī shì fǎ guó rén.|That chef is French.
我 认识 他。|wǒ rèn shi tā.|I know him.
认识 你 很 高兴。|rèn shi nǐ hěn gāo xìng.|I am glad to meet you.
你 认识 陈 老师 吗？|nǐ rèn shi chén lǎo shī ma?|Do you know Teacher Chen?
今天 我 很 高兴。|jīn tiān wǒ hěn gāo xìng.|I am happy today.
奶奶 来 了，我们 都 很 高兴。|nǎi nai lái le, wǒ men dōu hěn gāo xìng.|Grandma has come, and we are all glad.
我 介绍 我 的 朋友。|wǒ jiè shào wǒ de péng you.|I introduce my friend.
请 介绍 你 的 同学。|qǐng jiè shào nǐ de tóng xué.|Please introduce your classmate.
老师 介绍 新 同学。|lǎo shī jiè shào xīn tóng xué.|The teacher introduces a new classmate.
请问，您 贵姓？|qǐng wèn, nín guì xìng?|Excuse me, what is your surname?
先生，您 贵姓？|xiān sheng, nín guì xìng?|Sir, what is your surname?
您 贵姓？我 姓 陈。|nín guì xìng? wǒ xìng chén.|What is your surname? My surname is Chen.
他 姓 什么？|tā xìng shén me?|What is his surname?
我们 老师 姓 王。|wǒ men lǎo shī xìng wáng.|Our teacher's surname is Wang.
陈 先生 在 吗？|chén xiān sheng zài ma?|Is Mr. Chen in?
这 位 先生 是 医生。|zhè wèi xiān sheng shì yī shēng.|This gentleman is a doctor.
我 是 记者。|wǒ shì jì zhě.|I am a journalist.
那 个 记者 问 什么？|nà gè jì zhě wèn shén me?|What is that reporter asking?
记者 明天 来 学校。|jì zhě míng tiān lái xué xiào.|The journalist is coming to the school tomorrow.
请 进！|qǐng jìn!|Please come in!
他 进 图书馆 了。|tā jìn tú shū guǎn le.|He went into the library.
请 喝 咖啡。|qǐng hē kā fēi.|Please have some coffee.
你 可以 问 老师。|nǐ kě yǐ wèn lǎo shī.|You can ask the teacher.
我 要 问 他 的 名字。|wǒ yào wèn tā de míng zi.|I want to ask his name.
我 可以 进来 吗？|wǒ kě yǐ jìn lai ma?|May I come in?
你 今天 可以 休息。|nǐ jīn tiān kě yǐ xiū xi.|You can rest today.
学生 不 可以 进 这 个 楼。|xué sheng bù kě yǐ jìn zhè gè lóu.|Students may not enter this building.
他 明天 来 吗？|tā míng tiān lái ma?|Is he coming tomorrow?
朋友 今天 来 我 宿舍。|péng you jīn tiān lái wǒ sù shè.|A friend is coming to my dormitory today.
请 进来！|qǐng jìn lai!|Please come in!
老师 进来 了。|lǎo shī jìn lai le.|The teacher has come in.
我们 中午 吃+饭。|wǒ men zhōng wǔ chī fàn.|We eat at noon.
你 在 哪儿 吃+饭？|nǐ zài nǎ ér chī fàn?|Where do you eat?
他 请 我 吃+饭。|tā qǐng wǒ chī fàn.|He is treating me to a meal.
我 每天 学习 汉语。|wǒ měi tiān xué xí hàn yǔ.|I study Chinese every day.
她 在 图书馆 学习。|tā zài tú shū guǎn xué xí.|She is studying in the library.
我 喜欢 看+书。|wǒ xǐ huan kàn shū.|I like reading.
他 每天 看+书。|tā měi tiān kàn shū.|He reads every day.
下午 我 在 图书馆 看+书。|xià wǔ wǒ zài tú shū guǎn kàn shū.|In the afternoon I read in the library.
昨天 我 很 忙。|zuó tiān wǒ hěn máng.|I was busy yesterday.
你 昨天 在 哪儿？|nǐ zuó tiān zài nǎ ér?|Where were you yesterday?
昨天 他 没 来 学校。|zuó tiān tā méi lái xué xiào.|He did not come to school yesterday.
今天 你 忙 吗？|jīn tiān nǐ máng ma?|Are you busy today?
明天 我 休息。|míng tiān wǒ xiū xi.|I have a day off tomorrow.
明天 上午 我 工作。|míng tiān shàng wǔ wǒ gōng zuò.|I am working tomorrow morning.
妈妈 每天 都 很 忙。|mā ma měi tiān dōu hěn máng.|Mom is busy every day.
今天 上午 我 在 学校。|jīn tiān shàng wǔ wǒ zài xué xiào.|I was at school this morning.
他 上午 学习，下午 工作。|tā shàng wǔ xué xí, xià wǔ gōng zuò.|He studies in the morning and works in the afternoon.
中午 我 要 休息。|zhōng wǔ wǒ yào xiū xi.|I want to rest at noon.
你 中午 在 哪里？|nǐ zhōng wǔ zài nǎ lǐ?|Where are you at noon?
下午 你 做 什么？|xià wǔ nǐ zuò shén me?|What are you doing in the afternoon?
他 学习 语言。|tā xué xí yǔ yán.|He studies languages.
汉语 是 很 美 的 语言。|hàn yǔ shì hěn měi de yǔ yán.|Chinese is a beautiful language.
我 在 语言 学院 学习。|wǒ zài yǔ yán xué yuàn xué xí.|I study at a language institute.
你 是 哪 个 学院 的 学生？|nǐ shì nǎ gè xué yuàn de xué sheng?|Which college are you a student of?
我们 学院 有 餐厅。|wǒ men xué yuàn yǒu cān tīng.|Our college has a canteen.
他 是 加拿大 人。|tā shì jiā ná dà rén.|He is Canadian.
加拿大 很 大。|jiā ná dà hěn dà.|Canada is big.
我 哥哥 住 在 加拿大。|wǒ gē ge zhù zài jiā ná dà.|My older brother lives in Canada.
我们 有 一 个 女 老师。|wǒ men yǒu yí gè nǚ lǎo shī.|We have a female teacher.
那 个 女 医生 姓 陈。|nà gè nǚ yī shēng xìng chén.|That female doctor's surname is Chen.
她 是 我 女 朋友。|tā shì wǒ nǚ péng you.|She is my girlfriend.
请 坐！|qǐng zuò!|Please sit down!
你 坐 哪儿？|nǐ zuò nǎ ér?|Where are you sitting?
我 可以 坐 这儿 吗？|wǒ kě yǐ zuò zhè ér ma?|May I sit here?
谢谢，我 不 喝 咖啡。|xiè xie, wǒ bù hē kā fēi.|Thank you, I do not drink coffee.
谢谢 你！|xiè xie nǐ!|Thank you!
谢谢，再见！|xiè xie, zài jiàn!|Thank you, goodbye!
老师，再见！|lǎo shī, zài jiàn!|Goodbye, teacher!
再见，明天 见！|zài jiàn, míng tiān jiàn!|Goodbye, see you tomorrow!
你 明天 再 来 吧。|nǐ míng tiān zài lái ba.|Come again tomorrow.
请 再 坐 一下。|qǐng zài zuò yí xià.|Please sit a little longer.
我 要 再 问 老师。|wǒ yào zài wèn lǎo shī.|I want to ask the teacher again.
餐厅 在 哪儿？|cān tīng zài nǎ ér?|Where is the canteen?
我们 在 餐厅 吃+饭。|wǒ men zài cān tīng chī fàn.|We eat in the canteen.
小姐，您 贵姓？|xiǎo jiě, nín guì xìng?|Miss, what is your surname?
陈 小姐 是 律师。|chén xiǎo jiě shì lǜ shī.|Miss Chen is a lawyer.
那 位 小姐 是 谁？|nà wèi xiǎo jiě shì shéi?|Who is that young lady?
这 个 楼 有 六 层。|zhè gè lóu yǒu liù céng.|This building has six floors.
餐厅 在 二 层。|cān tīng zài èr céng.|The canteen is on the second floor.
我 住 在 八 层。|wǒ zhù zài bā céng.|I live on the eighth floor.
他 住 九 号 房间。|tā zhù jiǔ hào fáng jiān.|He lives in room number nine.
你 住 多少 号？|nǐ zhù duō shao hào?|What is your room number?
我 的 房间 是 五 零 三 号。|wǒ de fáng jiān shì wǔ líng sān hào.|My room is number 503.
对不起，我 来 晚 了。|duì bu qǐ, wǒ lái wǎn le.|Sorry, I am late.
现在 很 晚 了。|xiàn zài hěn wǎn le.|It is late now.
他 每天 很 晚 睡觉。|tā měi tiān hěn wǎn shuì jiào.|He goes to bed late every day.
我 有 一 本 书。|wǒ yǒu yì běn shū.|I have one book.
请 说：一、二、三。|qǐng shuō: yī, èr, sān.|Please say: one, two, three.
二 号 楼 在 哪里？|èr hào lóu zài nǎ lǐ?|Where is building number two?
我 有 三 本 词典。|wǒ yǒu sān běn cí diǎn.|I have three dictionaries.
我们 宿舍 有 四 个 人。|wǒ men sù shè yǒu sì gè rén.|There are four people in our dormitory room.
图书馆 有 四 层。|tú shū guǎn yǒu sì céng.|The library has four floors.
我 有 五 个 中国 朋友。|wǒ yǒu wǔ gè zhōng guó péng you.|I have five Chinese friends.
一 个 星期 工作 五 天。|yí gè xīng qī gōng zuò wǔ tiān.|I work five days a week.
我 六 点 吃+饭。|wǒ liù diǎn chī fàn.|I eat at six o'clock.
这儿 有 六 个 学生。|zhè ér yǒu liù gè xué sheng.|There are six students here.
一 个 星期 有 七 天。|yí gè xīng qī yǒu qī tiān.|A week has seven days.
他 有 七 本 汉语 书。|tā yǒu qī běn hàn yǔ shū.|He has seven Chinese books.
我 住 七 号 楼。|wǒ zhù qī hào lóu.|I live in building number seven.
八 个 人 在 餐厅。|bā gè rén zài cān tīng.|Eight people are in the canteen.
我们 八 点 上课。|wǒ men bā diǎn shàng kè.|Our class starts at eight o'clock.
我们 班 有 九 个 女 同学。|wǒ men bān yǒu jiǔ gè nǚ tóng xué.|There are nine female classmates in our class.
明天 九 点 见！|míng tiān jiǔ diǎn jiàn!|See you at nine tomorrow!
他 有 十 个 学生。|tā yǒu shí gè xué sheng.|He has ten students.
这 个 楼 有 十 层。|zhè gè lóu yǒu shí céng.|This building has ten floors.
我 晚上 十 点 睡觉。|wǒ wǎn shang shí diǎn shuì jiào.|I go to sleep at ten in the evening.
学院 有 三 百 个 学生。|xué yuàn yǒu sān bǎi gè xué sheng.|The college has three hundred students.
图书馆 有 五 百 本 汉语 书。|tú shū guǎn yǒu wǔ bǎi běn hàn yǔ shū.|The library has five hundred Chinese books.
这 本 书 有 二 百 页。|zhè běn shū yǒu èr bǎi yè.|This book has two hundred pages.
他 住 四 零 六 号。|tā zhù sì líng liù hào.|He lives in number 406.
今天 很 冷，零 度。|jīn tiān hěn lěng, líng dù.|It is cold today, zero degrees.
我 有 两 个 弟弟。|wǒ yǒu liǎng gè dì di.|I have two younger brothers.
他 买 两 本 书。|tā mǎi liǎng běn shū.|He is buying two books.
这儿 有 两 个 餐厅。|zhè ér yǒu liǎng gè cān tīng.|There are two canteens here.
你 去 哪儿？|nǐ qù nǎ ér?|Where are you going?
我 去 商店 买 水果。|wǒ qù shāng diàn mǎi shuǐ guǒ.|I am going to the shop to buy fruit.
我们 一起 去 公园 吧。|wǒ men yì qǐ qù gōng yuán ba.|Let's go to the park together.
我 喜欢 游泳。|wǒ xǐ huan yóu yǒng.|I like swimming.
周末 我们 去 游泳。|zhōu mò wǒ men qù yóu yǒng.|We are going swimming at the weekend.
今天 太 冷，不 能 游泳。|jīn tiān tài lěng, bù néng yóu yǒng.|It is too cold to swim today.
爷爷 喜欢 京剧。|yé ye xǐ huan jīng jù.|Grandpa likes Peking opera.
京剧 很 有意思。|jīng jù hěn yǒu yì si.|Peking opera is interesting.
你 觉得 京剧 怎么样？|nǐ jué de jīng jù zěn me yàng?|What do you think of Peking opera?
公园 在 河边。|gōng yuán zài hé biān.|The park is by the river.
爷爷 每天 去 公园。|yé ye měi tiān qù gōng yuán.|Grandpa goes to the park every day.
商店 在 公园 的 右边。|shāng diàn zài gōng yuán de yòu bian.|The shop is to the right of the park.
这 个 商店 卖 衣服。|zhè gè shāng diàn mài yī fu.|This shop sells clothes.
妈妈 在 厨房。|mā ma zài chú fáng.|Mom is in the kitchen.
厨房 在 哪里？|chú fáng zài nǎ lǐ?|Where is the kitchen?
苹果 在 厨房。|píng guǒ zài chú fáng.|The apples are in the kitchen.
我们 在 河边 玩。|wǒ men zài hé biān wán.|We are having fun by the river.
他 在 河边 画画。|tā zài hé biān huà huà.|He is painting by the river.
周末 我们 去 爬山。|zhōu mò wǒ men qù pá shān.|We are going hiking at the weekend.
爸爸 喜欢 爬山。|bà ba xǐ huan pá shān.|Dad likes climbing mountains.
今天 太 热，不 去 爬山。|jīn tiān tài rè, bú qù pá shān.|It is too hot today, I am not going hiking.
妹妹 在 公园 玩。|mèi mei zài gōng yuán wán.|My younger sister is playing in the park.
你 来 我 这儿 玩 吧。|nǐ lái wǒ zhè ér wán ba.|Come and have fun at my place.
我们 一起 学习 吧。|wǒ men yì qǐ xué xí ba.|Let's study together.
他们 一起 吃+饭。|tā men yì qǐ chī fàn.|They eat together.
她 唱 得 很 好听。|tā chàng de hěn hǎo tīng.|She sings beautifully.
你们 唱 什么？|nǐ men chàng shén me?|What are you singing?
妹妹 喜欢 唱+歌。|mèi mei xǐ huan chàng gē.|My younger sister likes singing.
你 笑 什么？|nǐ xiào shén me?|What are you laughing at?
妹妹 很 开心，她 在 笑。|mèi mei hěn kāi xīn, tā zài xiào.|My younger sister is happy, she is smiling.
大家 都 笑 了。|dà jiā dōu xiào le.|Everyone laughed.
妹妹 喜欢 画画。|mèi mei xǐ huan huà huà.|My younger sister likes drawing.
你 会 画画 吗？|nǐ huì huà huà ma?|Can you draw?
他 生病 了。|tā shēng bìng le.|He has fallen ill.
爷爷 生病 了，我 去 看 他。|yé ye shēng bìng le, wǒ qù kàn tā.|Grandpa is ill, I am going to see him.
我 今天 生病，不 去 学校。|wǒ jīn tiān shēng bìng, bú qù xué xiào.|I am ill today and not going to school.
我 觉得 很 冷。|wǒ jué de hěn lěng.|I feel cold.
我 觉得 汉语 很 有意思。|wǒ jué de hàn yǔ hěn yǒu yì si.|I think Chinese is interesting.
今天 天气 怎么样？|jīn tiān tiān qì zěn me yàng?|How is the weather today?
我们 去 游泳，怎么样？|wǒ men qù yóu yǒng, zěn me yàng?|How about going for a swim?
这 本 书 很 有意思。|zhè běn shū hěn yǒu yì si.|This book is interesting.
太 好 了！|tài hǎo le!|Great!
蛋糕 太 甜 了。|dàn gāo tài tián le.|The cake is too sweet.
今天 我 很 开心。|jīn tiān wǒ hěn kāi xīn.|I am happy today.
生日 那 天 他 很 开心。|shēng rì nà tiān tā hěn kāi xīn.|He was happy on his birthday.
这 个 音乐 很 好听。|zhè gè yīn yuè hěn hǎo tīng.|This music is pleasant to hear.
这 件 衣服 很 好看。|zhè jiàn yī fu hěn hǎo kàn.|This piece of clothing is pretty.
你 妹妹 很 好看。|nǐ mèi mei hěn hǎo kàn.|Your younger sister is pretty.
苹果 很 甜。|píng guǒ hěn tián.|The apple is sweet.
我 喜欢 甜 的 水果。|wǒ xǐ huan tián de shuǐ guǒ.|I like sweet fruit.
天 很 蓝。|tiān hěn lán.|The sky is blue.
我 休息 两 天。|wǒ xiū xi liǎng tiān.|I am resting for two days.
今天 天气 很 好。|jīn tiān tiān qì hěn hǎo.|The weather is good today.
我 喜欢 冬天 的 天气。|wǒ xǐ huan dōng tiān de tiān qì.|I like winter weather.
你 什么 时候 来？|nǐ shén me shí hou lái?|When are you coming?
你 的 生日 是 什么 时候？|nǐ de shēng rì shì shén me shí hou?|When is your birthday?
休息 的 时候 我 看+书。|xiū xi de shí hou wǒ kàn shū.|I read when I am resting.
你 现在 在 哪儿？|nǐ xiàn zài zài nǎ ér?|Where are you now?
我 现在 不 累。|wǒ xiàn zài bú lèi.|I am not tired now.
我 每天 学习 两 个 小时。|wǒ měi tiān xué xí liǎng gè xiǎo shí.|I study for two hours every day.
他们 玩 三 个 小时。|tā men wán sān gè xiǎo shí.|They play for three hours.
一 个 小时 太 少 了。|yí gè xiǎo shí tài shǎo le.|One hour is too little.
周末 你 做 什么？|zhōu mò nǐ zuò shén me?|What are you doing at the weekend?
冬天 很 冷。|dōng tiān hěn lěng.|Winter is cold.
你 喜欢 冬天 吗？|nǐ xǐ huan dōng tiān ma?|Do you like winter?
今天 很 热。|jīn tiān hěn rè.|It is hot today.
我 要 喝 热 咖啡。|wǒ yào hē rè kā fēi.|I want to drink hot coffee.
你 冷 吗？|nǐ lěng ma?|Are you cold?
我 喜欢 蓝 衣服。|wǒ xǐ huan lán yī fu.|I like blue clothes.
她 买 蓝 的 笔。|tā mǎi lán de bǐ.|She is buying a blue pen.
天 很 蓝，白云 很 好看。|tiān hěn lán, bái yún hěn hǎo kàn.|The sky is blue and the white clouds are pretty.
今天 没有 白云。|jīn tiān méi yǒu bái yún.|There are no white clouds today.
妹妹 喜欢 画 白云。|mèi mei xǐ huan huà bái yún.|My younger sister likes drawing white clouds.
爷爷 在 公园 休息。|yé ye zài gōng yuán xiū xi.|Grandpa is resting in the park.
我 每天 吃 水果。|wǒ měi tiān chī shuǐ guǒ.|I eat fruit every day.
你 喜欢 什么 水果？|nǐ xǐ huan shén me shuǐ guǒ?|What fruit do you like?
我 买 两 个 苹果。|wǒ mǎi liǎng gè píng guǒ.|I am buying two apples.
这 是 谁 的 衣服？|zhè shì shéi de yī fu?|Whose clothes are these?
今天 是 妈妈 的 生日。|jīn tiān shì mā ma de shēng rì.|Today is Mom's birthday.
这 是 你 的 生日 蛋糕。|zhè shì nǐ de shēng rì dàn gāo.|This is your birthday cake.
妹妹 爱 吃 蛋糕。|mèi mei ài chī dàn gāo.|My younger sister loves eating cake.
请 开 门。|qǐng kāi mén.|Please open the door.
请 关 门。|qǐng guān mén.|Please close the door.
商店 九 点 开 门。|shāng diàn jiǔ diǎn kāi mén.|The shop opens at nine.
谁 会 开+车？|shéi huì kāi chē?|Who can drive?
外面 很 冷，关 门 吧。|wài miàn hěn lěng, guān mén ba.|It is cold outside, close the door.
你 可以 关 灯 吗？|nǐ kě yǐ guān dēng ma?|Can you turn off the light?
爸爸 每天 开+车 去 上班。|bà ba měi tiān kāi chē qù shàng bān.|Dad drives to work every day.
我 不 会 开+车。|wǒ bú huì kāi chē.|I cannot drive.
你 想 吃 什么？|nǐ xiǎng chī shén me?|What do you want to eat?
猫 在 睡觉。|māo zài shuì jiào.|The cat is sleeping.
我 想 睡觉。|wǒ xiǎng shuì jiào.|I want to sleep.
他 会 说 汉语。|tā huì shuō hàn yǔ.|He can speak Chinese.
你 说 什么？|nǐ shuō shén me?|What did you say?
我 喜欢 听 音乐。|wǒ xǐ huan tīng yīn yuè.|I like listening to music.
请 听 老师 说。|qǐng tīng lǎo shī shuō.|Please listen to the teacher speak.
你 听，谁 在 唱+歌？|nǐ tīng, shéi zài chàng gē?|Listen, who is singing?
我们 一起 看 电影 吧。|wǒ men yì qǐ kàn diàn yǐng ba.|Let's watch a film together.
你 看，下雪 了！|nǐ kàn, xià xuě le!|Look, it is snowing!
你 闻，这 是 什么 茶？|nǐ wén, zhè shì shén me chá?|Smell it, what tea is this?
她 在 闻 花。|tā zài wén huā.|She is smelling the flowers.
狗 闻 我 的 手。|gǒu wén wǒ de shǒu.|The dog smells my hand.
我 在 写 作业。|wǒ zài xiě zuò yè.|I am writing my homework.
请 写 你 的 名字。|qǐng xiě nǐ de míng zi.|Please write your name.
你 会 写 这 个 字 吗？|nǐ huì xiě zhè gè zì ma?|Can you write this character?
你 找 谁？|nǐ zhǎo shéi?|Who are you looking for?
我 在 找 我 的 猫。|wǒ zài zhǎo wǒ de māo.|I am looking for my cat.
他 在 找 工作。|tā zài zhǎo gōng zuò.|He is looking for a job.
请 给 我 一 本 书。|qǐng gěi wǒ yì běn shū.|Please give me a book.
妈妈 给 我 买 衣服。|mā ma gěi wǒ mǎi yī fu.|Mom buys clothes for me.
他 给 她 花。|tā gěi tā huā.|He gives her flowers.
我 想 妈妈。|wǒ xiǎng mā ma.|I miss my mom.
我 需要 休息。|wǒ xū yào xiū xi.|I need to rest.
你 需要 什么？|nǐ xū yào shén me?|What do you need?
学 汉语 需要 很 多 时间。|xué hàn yǔ xū yào hěn duō shí jiān.|Learning Chinese needs a lot of time.
你 能 来 吗？|nǐ néng lái ma?|Can you come?
我 能 吃 两 个 苹果。|wǒ néng chī liǎng gè píng guǒ.|I can eat two apples.
他们 在 唱+歌。|tā men zài chàng gē.|They are singing.
我 想 喝 可乐。|wǒ xiǎng hē kě lè.|I want to drink cola.
弟弟 爱 喝 可乐。|dì di ài hē kě lè.|My younger brother loves drinking cola.
可乐 太 甜 了。|kě lè tài tián le.|Cola is too sweet.
你 喝 茶 吗？|nǐ hē chá ma?|Do you drink tea?
爷爷 每天 喝 茶。|yé ye měi tiān hē chá.|Grandpa drinks tea every day.
公园 里 有 很 多 花。|gōng yuán lǐ yǒu hěn duō huā.|There are many flowers in the park.
这 朵 花 叫 什么 名字？|zhè duǒ huā jiào shén me míng zi?|What is this flower called?
今天 作业 很 多。|jīn tiān zuò yè hěn duō.|There is a lot of homework today.
这 个 电影 很 有意思。|zhè gè diàn yǐng hěn yǒu yì si.|This film is interesting.
你 喜欢 什么 电影？|nǐ xǐ huan shén me diàn yǐng?|What films do you like?
我 有 一 只 小 猫。|wǒ yǒu yì zhī xiǎo māo.|I have a kitten.
这 只 狗 很 大。|zhè zhī gǒu hěn dà.|This dog is big.
我 喜欢 狗，不 喜欢 猫。|wǒ xǐ huan gǒu, bù xǐ huan māo.|I like dogs, not cats.
苹果 很 大，也 很 甜。|píng guǒ hěn dà, yě hěn tián.|The apple is big and sweet too.
我们 学校 很 大。|wǒ men xué xiào hěn dà.|Our school is big.
我 的 房间 很 小。|wǒ de fáng jiān hěn xiǎo.|My room is small.
这 件 衣服 太 小 了。|zhè jiàn yī fu tài xiǎo le.|This piece of clothing is too small.
门 坏 了。|mén huài le.|The door is broken.
这 个 苹果 坏 了。|zhè gè píng guǒ huài le.|This apple has gone bad.
他 不+是 坏 人。|tā bú shì huài rén.|He is not a bad person.
现在 很 早。|xiàn zài hěn zǎo.|It is early now.
你 今天 来 得 很 早。|nǐ jīn tiān lái de hěn zǎo.|You came early today.
太 早 了，商店 没 开 门。|tài zǎo le, shāng diàn méi kāi mén.|It is too early, the shop is not open.
周末 公园 里 人 很 多。|zhōu mò gōng yuán lǐ rén hěn duō.|There are many people in the park at the weekend.
冬天 花 很 少。|dōng tiān huā hěn shǎo.|There are few flowers in winter.
你 吃 得 太 少 了。|nǐ chī de tài shǎo le.|You eat too little.
这 件 衣服 多少 钱？|zhè jiàn yī fu duō shao qián?|How much is this piece of clothing?
你们 学校 有 多少 学生？|nǐ men xué xiào yǒu duō shao xué sheng?|How many students does your school have?
请 喝 一点 水。|qǐng hē yì diǎn shuǐ.|Please drink a little water.
我 会 说 一点 汉语。|wǒ huì shuō yì diǎn hàn yǔ.|I can speak a little Chinese.
我 去 买 一点 水果。|wǒ qù mǎi yì diǎn shuǐ guǒ.|I am going to buy a little fruit.
你 为什么 学 汉语？|nǐ wèi shén me xué hàn yǔ?|Why do you study Chinese?
他 为什么 不 来？|tā wèi shén me bù lái?|Why is he not coming?
你 为什么 不 吃？|nǐ wèi shén me bù chī?|Why are you not eating?
今天 下雨。|jīn tiān xià yǔ.|It is raining today.
现在 下雨 吗？|xiàn zài xià yǔ ma?|Is it raining now?
下雨 了，我们 不 去 公园。|xià yǔ le, wǒ men bú qù gōng yuán.|It has started to rain, we are not going to the park.
冬天 下雪，夏天 下雨。|dōng tiān xià xuě, xià tiān xià yǔ.|It snows in winter and rains in summer.
明天 会 下雪。|míng tiān huì xià xuě.|It will snow tomorrow.
你们 几 点 上课？|nǐ men jǐ diǎn shàng kè?|What time does your class start?
上课 的 时候 不要 睡觉。|shàng kè de shí hou bú yào shuì jiào.|Do not sleep in class.
我们 现在 下课。|wǒ men xiàn zài xià kè.|Our class is over now.
你 什么 时候 下课？|nǐ shén me shí hou xià kè?|When does your class finish?
下课 了，我们 去 吃+饭 吧。|xià kè le, wǒ men qù chī fàn ba.|Class is over, let's go and eat.
下 个 星期 我 很 忙。|xià gè xīng qī wǒ hěn máng.|I am busy next week.
夏天 很 热。|xià tiān hěn rè.|Summer is hot.
夏天 我 每天 游泳。|xià tiān wǒ měi tiān yóu yǒng.|I swim every day in summer.
元旦 快乐！|yuán dàn kuài lè!|Happy New Year's Day!
元旦 我们 放假。|yuán dàn wǒ men fàng jià.|We have a day off on New Year's Day.
元旦 你 去 哪儿 玩？|yuán dàn nǐ qù nǎ ér wán?|Where are you going for fun on New Year's Day?
新年 快乐！|xīn nián kuài lè!|Happy New Year!
新年 你 有 什么 愿望？|xīn nián nǐ yǒu shén me yuàn wàng?|What is your wish for the New Year?
这 是 我 的 新年 礼物。|zhè shì wǒ de xīn nián lǐ wù.|This is my New Year present.
春节 我们 吃 饺子。|chūn jié wǒ men chī jiǎo zi.|We eat dumplings at the Spring Festival.
你 在 哪儿 过 春节？|nǐ zài nǎ ér guò chūn jié?|Where do you celebrate the Spring Festival?
春节 的 时候 学校 放假。|chūn jié de shí hou xué xiào fàng jià.|The school is on holiday during the Spring Festival.
祝 你 生日 快乐！|zhù nǐ shēng rì kuài lè!|Happy birthday to you!
我 给 妈妈 买 礼物。|wǒ gěi mā ma mǎi lǐ wù.|I am buying a present for Mom.
他 收到 很 多 礼物。|tā shōu dào hěn duō lǐ wù.|He received many presents.
我 的 愿望 是 去 中国。|wǒ de yuàn wàng shì qù zhōng guó.|My wish is to go to China.
你 的 愿望 是 什么？|nǐ de yuàn wàng shì shén me?|What is your wish?
我们 去 看 烟花 吧。|wǒ men qù kàn yān huā ba.|Let's go and watch the fireworks.
烟花 很 漂亮。|yān huā hěn piào liang.|The fireworks are beautiful.
新年 的 时候 有 烟花。|xīn nián de shí hou yǒu yān huā.|There are fireworks at New Year.
我们 一起 倒计时 吧。|wǒ men yì qǐ dào jì shí ba.|Let's count down together.
新年 倒计时：三、二、一！|xīn nián dào jì shí: sān, èr, yī!|New Year countdown: three, two, one!
大家 都 在 听 倒计时。|dà jiā dōu zài tīng dào jì shí.|Everyone is listening to the countdown.
奶奶 做 的 饺子 很 好吃。|nǎi nai zuò de jiǎo zi hěn hǎo chī.|Grandma's dumplings are delicious.
你 会 做 饺子 吗？|nǐ huì zuò jiǎo zi ma?|Can you make dumplings?
今天 晚上 有 派对。|jīn tiān wǎn shang yǒu pài duì.|There is a party this evening.
你 来 我 的 生日 派对 吗？|nǐ lái wǒ de shēng rì pài duì ma?|Are you coming to my birthday party?
派对 上 有 很 多 人。|pài duì shàng yǒu hěn duō rén.|There are many people at the party.
周末 我们 有 聚会。|zhōu mò wǒ men yǒu jù huì.|We have a get-together at the weekend.
聚会 什么 时候 开始？|jù huì shén me shí hou kāi shǐ?|When does the gathering start?
我 喜欢 和 朋友 聚会。|wǒ xǐ huan hé péng you jù huì.|I like getting together with friends.
你 怎么 过 新年？|nǐ zěn me guò xīn nián?|How do you celebrate the New Year?
妹妹 今天 过 生日。|mèi mei jīn tiān guò shēng rì.|My younger sister is celebrating her birthday today.
我 送 你 一 本 书。|wǒ sòng nǐ yì běn shū.|I am giving you a book as a gift.
他 送 我 生日 礼物。|tā sòng wǒ shēng rì lǐ wù.|He gives me a birthday present.
你 想 送 她 什么？|nǐ xiǎng sòng tā shén me?|What do you want to give her?
我 收到 了 你 的 礼物。|wǒ shōu dào le nǐ de lǐ wù.|I have received your present.
你 收到 花 了 吗？|nǐ shōu dào huā le ma?|Have you received the flowers?
祝 你 新年 快乐！|zhù nǐ xīn nián kuài lè!|I wish you a happy New Year!
祝 大家 春节 快乐！|zhù dà jiā chūn jié kuài lè!|Happy Spring Festival, everyone!
你们 什么 时候 放假？|nǐ men shén me shí hou fàng jià?|When does your holiday start?
生日 的 时候 可以 许愿。|shēng rì de shí hou kě yǐ xǔ yuàn.|You can make a wish on your birthday.
她 在 许愿。|tā zài xǔ yuàn.|She is making a wish.
我们 一起 许愿 吧。|wǒ men yì qǐ xǔ yuàn ba.|Let's make a wish together.
我们 一起 跨年 吧。|wǒ men yì qǐ kuà nián ba.|Let's see in the New Year together.
你 在 哪儿 跨年？|nǐ zài nǎ ér kuà nián?|Where are you seeing in the New Year?
跨年 的 时候 大家 看 烟花。|kuà nián de shí hou dà jiā kàn yān huā.|Everyone watches fireworks when seeing in the New Year.
我们 去 堆 雪人 吧。|wǒ men qù duī xuě rén ba.|Let's go and build a snowman.
弟弟 在 外面 堆 雪人。|dì di zài wài miàn duī xuě rén.|My younger brother is building a snowman outside.
你 会 堆 雪人 吗？|nǐ huì duī xuě rén ma?|Can you build a snowman?
这 个 雪人 很 大。|zhè gè xuě rén hěn dà.|This snowman is big.
冬天 我们 去 滑雪。|dōng tiān wǒ men qù huá xuě.|We go skiing in winter.
你 会 滑雪 吗？|nǐ huì huá xuě ma?|Can you ski?
滑雪 很 有意思。|huá xuě hěn yǒu yì si.|Skiing is fun.
我 不 会 滑冰。|wǒ bú huì huá bīng.|I cannot ice-skate.
他们 在 外面 滑冰。|tā men zài wài miàn huá bīng.|They are ice-skating outside.
你 喜欢 滑雪 还是 滑冰？|nǐ xǐ huan huá xuě hái shi huá bīng?|Do you like skiing or ice-skating?
下雪 了，我们 去 打雪仗 吧。|xià xuě le, wǒ men qù dǎ xuě zhàng ba.|It is snowing, let's go and have a snowball fight.
他们 在 外面 打雪仗。|tā men zài wài miàn dǎ xuě zhàng.|They are having a snowball fight outside.
弟弟 最 喜欢 打雪仗。|dì di zuì xǐ huan dǎ xuě zhàng.|My younger brother likes snowball fights most.
冬天 吃 火锅 很 暖和。|dōng tiān chī huǒ guō hěn nuǎn huo.|Eating hot pot in winter keeps you warm.
我们 去 吃 火锅 吧。|wǒ men qù chī huǒ guō ba.|Let's go and eat hot pot.
你 想 吃 饺子 还是 火锅？|nǐ xiǎng chī jiǎo zi hái shi huǒ guō?|Do you want to eat dumplings or hot pot?
外面 很 冷，戴 手套 吧。|wài miàn hěn lěng, dài shǒu tào ba.|It is cold outside, put on your gloves.
她 戴 蓝 围巾。|tā dài lán wéi jīn.|She is wearing a blue scarf.
别 忘 了 戴 围巾。|bié wàng le dài wéi jīn.|Do not forget to put on your scarf.
这 条 围巾 很 暖和。|zhè tiáo wéi jīn hěn nuǎn huo.|This scarf is warm.
我 的 手套 在 哪儿？|wǒ de shǒu tào zài nǎ ér?|Where are my gloves?
她 送 我 一 双 手套。|tā sòng wǒ yì shuāng shǒu tào.|She gives me a pair of gloves.
今天 很 暖和。|jīn tiān hěn nuǎn huo.|It is warm today.
天空 很 蓝。|tiān kōng hěn lán.|The sky is blue.
天空 中 有 白云。|tiān kōng zhōng yǒu bái yún.|There are white clouds in the sky.
你 看，天空 很 漂亮！|nǐ kàn, tiān kōng hěn piào liang!|Look, the sky is beautiful!
外面 下雪 了。|wài miàn xià xuě le.|It is snowing outside.
别 开 门，外面 很 冷。|bié kāi mén, wài miàn hěn lěng.|Do not open the door, it is cold outside.
别 说 了！|bié shuō le!|Stop talking!
我 忘 了 他 的 名字。|wǒ wàng le tā de míng zi.|I have forgotten his name.
对不起，我 忘 了。|duì bu qǐ, wǒ wàng le.|Sorry, I forgot.
我 最 喜欢 冬天。|wǒ zuì xǐ huan dōng tiān.|I like winter most.
谁 最 忙？|shéi zuì máng?|Who is the busiest?
周末 我 一般 休息。|zhōu mò wǒ yì bān xiū xi.|I usually rest at the weekend.
你 一般 几 点 睡觉？|nǐ yì bān jǐ diǎn shuì jiào?|What time do you usually go to sleep?
春节 我们 一般 吃 饺子。|chūn jié wǒ men yì bān chī jiǎo zi.|We usually eat dumplings at the Spring Festival.
你 喝 茶 还是 咖啡？|nǐ hē chá hái shi kā fēi?|Do you drink tea or coffee?
以前 我 不 会 说 汉语。|yǐ qián wǒ bú huì shuō hàn yǔ.|I could not speak Chinese before.
睡觉 以前 我 看+书。|shuì jiào yǐ qián wǒ kàn shū.|I read before going to sleep.
他 以前 是 老师。|tā yǐ qián shì lǎo shī.|He used to be a teacher.
这 个 字 怎么 写？|zhè gè zì zěn me xiě?|How do you write this character?
你 怎么 去 学校？|nǐ zěn me qù xué xiào?|How do you get to school?
你 有 时间 吗？|nǐ yǒu shí jiān ma?|Do you have time?
我 今天 没有 时间。|wǒ jīn tiān méi yǒu shí jiān.|I do not have time today.
早上 我 喝 咖啡。|zǎo shang wǒ hē kā fēi.|I drink coffee in the morning.
你 早上 几 点 去 学校？|nǐ zǎo shang jǐ diǎn qù xué xiào?|What time do you go to school in the morning?
早上 天气 很 冷。|zǎo shang tiān qì hěn lěng.|It is cold in the early morning.
晚上 我 在 宿舍 看+书。|wǎn shang wǒ zài sù shè kàn shū.|In the evening I read in the dormitory.
明天 晚上 你 有 时间 吗？|míng tiān wǎn shang nǐ yǒu shí jiān ma?|Do you have time tomorrow evening?
学校 什么 时候 开学？|xué xiào shén me shí hou kāi xué?|When does school start?
我们 明天 开学。|wǒ men míng tiān kāi xué.|Our term starts tomorrow.
开学 以前 我 想 去 玩。|kāi xué yǐ qián wǒ xiǎng qù wán.|I want to go and have fun before the term starts.
你 准备 好 了 吗？|nǐ zhǔn bèi hǎo le ma?|Are you ready?
妈妈 在 准备 生日 蛋糕。|mā ma zài zhǔn bèi shēng rì dàn gāo.|Mom is preparing the birthday cake.
我 需要 时间 准备。|wǒ xū yào shí jiān zhǔn bèi.|I need time to prepare.
爷爷 早上 去 散步。|yé ye zǎo shang qù sàn bù.|Grandpa goes for a walk in the early morning.
我们 去 河边 散步 吧。|wǒ men qù hé biān sàn bù ba.|Let's take a walk by the river.
我 晚上 喜欢 散步。|wǒ wǎn shang xǐ huan sàn bù.|I like walking in the evening.
别 忘 了 带 伞。|bié wàng le dài sǎn.|Do not forget to bring an umbrella.
我 没 带 课本。|wǒ méi dài kè běn.|I did not bring my textbook.
你 带 水 了 吗？|nǐ dài shuǐ le ma?|Did you bring water?
下雨 了，你 有 伞 吗？|xià yǔ le, nǐ yǒu sǎn ma?|It is raining, do you have an umbrella?
这 是 谁 的 伞？|zhè shì shéi de sǎn?|Whose umbrella is this?
我们 去 打+球 吧。|wǒ men qù dǎ qiú ba.|Let's go and play ball.
下午 我 和 同学 打+球。|xià wǔ wǒ hé tóng xué dǎ qiú.|I play ball with my classmates in the afternoon.
弟弟 最 喜欢 打+球。|dì di zuì xǐ huan dǎ qiú.|My younger brother likes playing ball most.
别 打 弟弟！|bié dǎ dì di!|Do not hit your younger brother!
你 的 球 在 外面。|nǐ de qiú zài wài miàn.|Your ball is outside.
爸爸 送 我 一 个 球。|bà ba sòng wǒ yí gè qiú.|Dad gives me a ball.
很 抱歉，我 来 晚 了。|hěn bào qiàn, wǒ lái wǎn le.|I am very sorry, I am late.
抱歉，我 今天 没有 时间。|bào qiàn, wǒ jīn tiān méi yǒu shí jiān.|Sorry, I do not have time today.
抱歉，我 忘 了 你 的 生日。|bào qiàn, wǒ wàng le nǐ de shēng rì.|I am sorry, I forgot your birthday.
恐怕 明天 会 下雨。|kǒng pà míng tiān huì xià yǔ.|I am afraid it will rain tomorrow.
我 恐怕 不 能 去。|wǒ kǒng pà bù néng qù.|I am afraid I cannot go.
今天 恐怕 不 行。|jīn tiān kǒng pà bù xíng.|I am afraid today will not do.
明天 去，行 吗？|míng tiān qù, xíng ma?|Is it all right to go tomorrow?
行，我们 一起 去。|xíng, wǒ men yì qǐ qù.|OK, we will go together.
请 再 说 一 遍。|qǐng zài shuō yí biàn.|Please say it once more.
这 本 书 我 看 了 两 遍。|zhè běn shū wǒ kàn le liǎng biàn.|I have read this book twice.
每 个 字 写 五 遍。|měi gè zì xiě wǔ biàn.|Write each character five times.
请 等 一下。|qǐng děng yí xià.|Please wait a moment.
我 想 休息 一下。|wǒ xiǎng xiū xi yí xià.|I want to rest a bit.
你 看 一下 这 个 问题。|nǐ kàn yí xià zhè gè wèn tí.|Have a look at this question.
我 在 门 外面 等 你。|wǒ zài mén wài miàn děng nǐ.|I am waiting for you outside the door.
你 在 等 谁？|nǐ zài děng shéi?|Who are you waiting for?
他 是 汉语 教授。|tā shì hàn yǔ jiào shòu.|He is a professor of Chinese.
教授 问 了 一 个 问题。|jiào shòu wèn le yí gè wèn tí.|The professor asked a question.
这 位 教授 很 有名。|zhè wèi jiào shòu hěn yǒu míng.|This professor is famous.
她 教 我们 汉语。|tā jiāo wǒ men hàn yǔ.|She teaches us Chinese.
你 能 教 我 游泳 吗？|nǐ néng jiāo wǒ yóu yǒng ma?|Can you teach me to swim?
谁 教 你 开+车？|shéi jiāo nǐ kāi chē?|Who is teaching you to drive?
这 是 我 的 名片。|zhè shì wǒ de míng piàn.|This is my business card.
教授 给 我 一 张 名片。|jiào shòu gěi wǒ yì zhāng míng piàn.|The professor gives me a business card.
您 有 名片 吗？|nín yǒu míng piàn ma?|Do you have a business card?
我 买 两 张 电影 票。|wǒ mǎi liǎng zhāng diàn yǐng piào.|I am buying two film tickets.
宿舍 里 有 四 张 桌子。|sù shè lǐ yǒu sì zhāng zhuō zi.|There are four desks in the dormitory room.
我 有 一 个 问题。|wǒ yǒu yí gè wèn tí.|I have a question.
请 回答 我 的 问题。|qǐng huí dá wǒ de wèn tí.|Please answer my question.
谁 能 回答？|shéi néng huí dá?|Who can answer?
他 回答 得 很 好。|tā huí dá de hěn hǎo.|He answers well.
请 大家 一起 读。|qǐng dà jiā yì qǐ dú.|Please read aloud together, everyone.
这 个 字 怎么 读？|zhè gè zì zěn me dú?|How do you read this character aloud?
请 再 读 一 遍。|qǐng zài dú yí biàn.|Please read it aloud once more.
我 的 书包 在 桌子 上。|wǒ de shū bāo zài zhuō zi shang.|My schoolbag is on the table.
书包 里 有 什么？|shū bāo lǐ yǒu shén me?|What is in the schoolbag?
妈妈 给 我 买 书包。|mā ma gěi wǒ mǎi shū bāo.|Mom buys me a schoolbag.
桌子 上 有 三 本 书。|zhuō zi shang yǒu sān běn shū.|There are three books on the table.
哥哥 很 高，弟弟 很 矮。|gē ge hěn gāo, dì di hěn ǎi.|The older brother is tall, the younger one is short.
你 爸爸 高 吗？|nǐ bà ba gāo ma?|Is your dad tall?
这 个 楼 很 高。|zhè gè lóu hěn gāo.|This building is tall.
我 不 高，也 不 矮。|wǒ bù gāo, yě bù ǎi.|I am neither tall nor short.
这 张 桌子 太 矮 了。|zhè zhāng zhuō zi tài ǎi le.|This table is too low.
你 的 猫 很 可爱。|nǐ de māo hěn kě ài.|Your cat is cute.
妹妹 很 可爱。|mèi mei hěn kě ài.|My younger sister is cute.
这 个 雪人 真 可爱！|zhè gè xuě rén zhēn kě ài!|This snowman is so cute!
他 是 有名 的 演员。|tā shì yǒu míng de yǎn yuán.|He is a famous actor.
大家 都 喜欢 她。|dà jiā dōu xǐ huan tā.|Everyone likes her.
大家 好！|dà jiā hǎo!|Hello, everyone!
我 自己 做+饭。|wǒ zì jǐ zuò fàn.|I cook for myself.
请 介绍 一下 自己。|qǐng jiè shào yí xià zì jǐ.|Please introduce yourself.
他 自己 去 商店。|tā zì jǐ qù shāng diàn.|He goes to the shop by himself.
啊，我 知道 了！|à, wǒ zhī dào le!|Ah, now I know!
啊，您 就是 陈 教授！|à, nín jiù shì chén jiào shòu!|Oh, you are Professor Chen!
啊，我 忘 了 带 书包！|à, wǒ wàng le dài shū bāo!|Oh, I forgot to bring my schoolbag!
你 会 做+饭 吗？|nǐ huì zuò fàn ma?|Can you cook?
早上 我 吃 一 个 鸡蛋。|zǎo shang wǒ chī yí gè jī dàn.|I eat an egg in the morning.
做 蛋糕 需要 鸡蛋。|zuò dàn gāo xū yào jī dàn.|You need eggs to make a cake.
妈妈 去 买 鸡蛋。|mā ma qù mǎi jī dàn.|Mom is going to buy eggs.
我 早上 吃 面包。|wǒ zǎo shang chī miàn bāo.|I eat bread in the morning.
这 个 面包 很 好吃。|zhè gè miàn bāo hěn hǎo chī.|This bread is delicious.
桌子 上 有 面包 和 鸡蛋。|zhuō zi shang yǒu miàn bāo hé jī dàn.|There are bread and eggs on the table.
妈妈 在 打 电话。|mā ma zài dǎ diàn huà.|Mom is on the phone.
你 的 电话 是 多少？|nǐ de diàn huà shì duō shao?|What is your phone number?
晚上 我 给 你 打 电话。|wǎn shang wǒ gěi nǐ dǎ diàn huà.|I will phone you in the evening.
我们 坐 火车 去 北京。|wǒ men zuò huǒ chē qù běi jīng.|We are going to Beijing by train.
火车 几 点 开？|huǒ chē jǐ diǎn kāi?|What time does the train leave?
我 喜欢 坐 火车。|wǒ xǐ huan zuò huǒ chē.|I like travelling by train.
我 骑 自行车 去 学校。|wǒ qí zì xíng chē qù xué xiào.|I go to school by bicycle.
你 会 骑 自行车 吗？|nǐ huì qí zì xíng chē ma?|Can you ride a bicycle?
他 会 骑 马。|tā huì qí mǎ.|He can ride a horse.
这 是 我 的 自行车。|zhè shì wǒ de zì xíng chē.|This is my bicycle.
你好，你 好 吗？|nǐ hǎo, nǐ hǎo ma?|Hello, how are you?
你好！我 很 好。|nǐ hǎo! wǒ hěn hǎo.|Hello! I am fine.
你好，我 很 忙。|nǐ hǎo, wǒ hěn máng.|Hello, I am busy.
你好，你 是 老师 吗？|nǐ hǎo, nǐ shì lǎo shī ma?|Hello, are you a teacher?
你好，请 坐。|nǐ hǎo, qǐng zuò.|Hello, please sit down.
她 很 好，你 呢？|tā hěn hǎo, nǐ ne?|She is fine, and you?
他 很 忙，你们 呢？|tā hěn máng, nǐ men ne?|He is busy, and you?
你 呢？你 好 吗？|nǐ ne? nǐ hǎo ma?|And you? How are you?
我们 都 很 好，他们 呢？|wǒ men dōu hěn hǎo, tā men ne?|We are all fine, and they?
它 好 吗？|tā hǎo ma?|Is it good?
它 也 很 好。|tā yě hěn hǎo.|It is good too.
它 不 好。|tā bù hǎo.|It is not good.
它 很 小。|tā hěn xiǎo.|It is small.
它 要 喝 水 吗？|tā yào hē shuǐ ma?|Does it want to drink water?
她们 好 吗？|tā men hǎo ma?|How are they?
她们 也 很 好。|tā men yě hěn hǎo.|They are fine too.
她们 忙 吗？|tā men máng ma?|Are they busy?
她们 都 很 忙。|tā men dōu hěn máng.|They are all busy.
我 很 好，她们 呢？|wǒ hěn hǎo, tā men ne?|I am fine, and they?
它们 好 吗？|tā men hǎo ma?|Are they good?
它们 也 很 好。|tā men yě hěn hǎo.|They are good too.
它们 都 很 好。|tā men dōu hěn hǎo.|They are all good.
它们 要 喝 水。|tā men yào hē shuǐ.|They want to drink water.
它们 不 大。|tā men bú dà.|They are not big.
我 没有 男+朋友。|wǒ méi yǒu nán péng you.|I do not have a boyfriend.
他 是 我 男+朋友。|tā shì wǒ nán péng you.|He is my boyfriend.
你 有 男+朋友 吗？|nǐ yǒu nán péng you ma?|Do you have a boyfriend?
你们 是 哪 国 人？|nǐ men shì nǎ guó rén?|What country are you all from?
陈 老师 是 哪 国 人？|chén lǎo shī shì nǎ guó rén?|What country is Teacher Chen from?
这 位 医生 是 哪 国 人？|zhè wèi yī shēng shì nǎ guó rén?|What country is this doctor from?
他们 都 是 哪 国 人？|tā men dōu shì nǎ guó rén?|What countries are they all from?
这 是 哪 国 的 咖啡？|zhè shì nǎ guó de kā fēi?|What country is this coffee from?
我 妈妈 也 学 外语。|wǒ mā ma yě xué wài yǔ.|My mom studies a foreign language too.
她 不 学 外语。|tā bù xué wài yǔ.|She does not study a foreign language.
他 要 学 外语。|tā yào xué wài yǔ.|He wants to study a foreign language.
谁 是 外语 老师？|shéi shì wài yǔ lǎo shī?|Who is the foreign language teacher?
外婆 不 忙。|wài pó bù máng.|Grandma is not busy.
外婆 要 喝 水。|wài pó yào hē shuǐ.|Grandma wants to drink water.
我 外婆 也 是 医生。|wǒ wài pó yě shì yī shēng.|My grandmother is a doctor too.
奶奶 和 外婆 都 很 好。|nǎi nai hé wài pó dōu hěn hǎo.|Both of my grandmothers are well.
工人 要 喝 水。|gōng rén yào hē shuǐ.|The worker wants to drink water.
我 弟弟 也 是 工人。|wǒ dì di yě shì gōng rén.|My younger brother is a worker too.
谁 是 工人？|shéi shì gōng rén?|Who is a worker?
那 个 工人 是 我 朋友。|nà gè gōng rén shì wǒ péng you.|That worker is my friend.
你 爸爸 是 工人 吗？|nǐ bà ba shì gōng rén ma?|Is your dad a worker?
他 也 是 商人。|tā yě shì shāng rén.|He is a businessman too.
您 是 商人 吗？|nín shì shāng rén ma?|Are you a businessman?
我 不+是 商人。|wǒ bú shì shāng rén.|I am not a businessman.
商人 要 喝 咖啡。|shāng rén yào hē kā fēi.|The businessman wants to drink coffee.
他们 都 是 商人。|tā men dōu shì shāng rén.|They are all businessmen.
律师 都 很 忙。|lǜ shī dōu hěn máng.|Lawyers are all busy.
我 朋友 也 是 律师。|wǒ péng you yě shì lǜ shī.|My friend is a lawyer too.
陈 律师 喝 咖啡。|chén lǜ shī hē kā fēi.|Lawyer Chen drinks coffee.
谁 是 律师？|shéi shì lǜ shī?|Who is a lawyer?
您 是 干部 吗？|nín shì gàn bù ma?|Are you an official?
她 不+是 干部。|tā bú shì gàn bù.|She is not an official.
我 奶奶 是 干部。|wǒ nǎi nai shì gàn bù.|My grandmother is an official.
那 个 人 是 干部。|nà gè rén shì gàn bù.|That person is an official.
他们 都 是 干部。|tā men dōu shì gàn bù.|They are all officials.
您 是 厂长 吗？|nín shì chǎng zhǎng ma?|Are you the factory director?
他 不+是 厂长。|tā bú shì chǎng zhǎng.|He is not the factory director.
厂长 要 喝 咖啡。|chǎng zhǎng yào hē kā fēi.|The factory director wants to drink coffee.
陈 厂长 很 好。|chén chǎng zhǎng hěn hǎo.|Director Chen is very good.
那 是 我们 的 厂长。|nà shì wǒ men de chǎng zhǎng.|That is our factory director.
我 不+是 农民。|wǒ bú shì nóng mín.|I am not a farmer.
她 爸爸 也 是 农民。|tā bà ba yě shì nóng mín.|Her dad is a farmer too.
谁 是 农民？|shéi shì nóng mín?|Who is a farmer?
那 个 农民 很 忙。|nà gè nóng mín hěn máng.|That farmer is busy.
农民 要 喝 水。|nóng mín yào hē shuǐ.|The farmer wants to drink water.
陈 老师 是 中国+人。|chén lǎo shī shì zhōng guó rén.|Teacher Chen is Chinese.
我 不+是 中国+人。|wǒ bú shì zhōng guó rén.|I am not Chinese.
谁 是 中国+人？|shéi shì zhōng guó rén?|Who is Chinese?
我 妈妈 也 是 中国+人。|wǒ mā ma yě shì zhōng guó rén.|My mom is Chinese too.
中国+人 爱 喝 茶。|zhōng guó rén ài hē chá.|The Chinese love drinking tea.
你 是 英国+人 吗？|nǐ shì yīng guó rén ma?|Are you British?
那 个 英国+人 是 律师。|nà gè yīng guó rén shì lǜ shī.|That Briton is a lawyer.
他们 都 是 英国+人。|tā men dōu shì yīng guó rén.|They are all British.
我 朋友 也 是 英国+人。|wǒ péng you yě shì yīng guó rén.|My friend is British too.
我 男+朋友 是 英国+人。|wǒ nán péng you shì yīng guó rén.|My boyfriend is British.
他 不+是 德国+人。|tā bú shì dé guó rén.|He is not German.
我 爸爸 是 德国+人。|wǒ bà ba shì dé guó rén.|My dad is German.
她 也 是 德国+人。|tā yě shì dé guó rén.|She is German too.
谁 是 德国+人？|shéi shì dé guó rén?|Who is German?
那 个 商人 是 德国+人。|nà gè shāng rén shì dé guó rén.|That businessman is German.
你 是 美国+人 吗？|nǐ shì měi guó rén ma?|Are you American?
我 也 是 美国+人。|wǒ yě shì měi guó rén.|I am American too.
那 个 美国+人 是 商人。|nà gè měi guó rén shì shāng rén.|That American is a businessman.
我们 老师 是 美国+人。|wǒ men lǎo shī shì měi guó rén.|Our teacher is American.
他们 都 是 美国+人。|tā men dōu shì měi guó rén.|They are all American.
我 朋友 是 法国+人。|wǒ péng you shì fǎ guó rén.|My friend is French.
他 不+是 法国+人。|tā bú shì fǎ guó rén.|He is not French.
那 个 法国+人 是 谁？|nà gè fǎ guó rén shì shéi?|Who is that French person?
我们 都 是 法国+人。|wǒ men dōu shì fǎ guó rén.|We are all French.
你 是 俄国+人 吗？|nǐ shì é guó rén ma?|Are you Russian?
她 不+是 俄国+人。|tā bú shì é guó rén.|She is not Russian.
他们 都 是 俄国+人。|tā men dōu shì é guó rén.|They are all Russian.
我 朋友 也 是 俄国+人。|wǒ péng you yě shì é guó rén.|My friend is Russian too.
那 个 俄国+人 是 医生。|nà gè é guó rén shì yī shēng.|That Russian is a doctor.
我 是 俄罗斯+人。|wǒ shì é luó sī rén.|I am Russian.
他 爸爸 是 俄罗斯+人。|tā bà ba shì é luó sī rén.|His dad is Russian.
他们 都 是 俄罗斯+人。|tā men dōu shì é luó sī rén.|They are all Russian.
我 不+是 俄罗斯+人。|wǒ bú shì é luó sī rén.|I am not Russian.
那 个 俄罗斯+人 要 咖啡。|nà gè é luó sī rén yào kā fēi.|That Russian wants coffee.
你 是 日本+人 吗？|nǐ shì rì běn rén ma?|Are you Japanese?
她 妈妈 是 日本+人。|tā mā ma shì rì běn rén.|Her mom is Japanese.
那 个 日本+人 是 商人。|nà gè rì běn rén shì shāng rén.|That Japanese person is a businessman.
他们 也 是 日本+人。|tā men yě shì rì běn rén.|They are Japanese too.
谁 是 日本+人？|shéi shì rì běn rén?|Who is Japanese?
你 是 乌克兰+人 吗？|nǐ shì wū kè lán rén ma?|Are you Ukrainian?
他 不+是 乌克兰+人。|tā bú shì wū kè lán rén.|He is not Ukrainian.
我 外婆 也 是 乌克兰+人。|wǒ wài pó yě shì wū kè lán rén.|My grandmother is Ukrainian too.
那 个 医生 是 乌克兰+人。|nà gè yī shēng shì wū kè lán rén.|That doctor is Ukrainian.
谁 是 乌克兰+人？|shéi shì wū kè lán rén?|Who is Ukrainian?
你 同屋 叫 什么？|nǐ tóng wū jiào shén me?|What is your roommate called?
我 同屋 也 是 留学生。|wǒ tóng wū yě shì liú xué shēng.|My roommate is an international student too.
我 有 两 个 同屋。|wǒ yǒu liǎng gè tóng wū.|I have two roommates.
你 同屋 在 哪儿？|nǐ tóng wū zài nǎ ér?|Where is your roommate?
你 是 留学生 吗？|nǐ shì liú xué shēng ma?|Are you an international student?
我们 都 是 留学生。|wǒ men dōu shì liú xué shēng.|We are all international students.
留学生 宿舍 在 那儿。|liú xué shēng sù shè zài nà ér.|The international students' dormitory is over there.
那 个 留学生 叫 什么 名字？|nà gè liú xué shēng jiào shén me míng zi?|What is that international student's name?
我 同屋 会 说 日语。|wǒ tóng wū huì shuō rì yǔ.|My roommate can speak Japanese.
日语 老师 在 学校。|rì yǔ lǎo shī zài xué xiào.|The Japanese teacher is at school.
这 本 日语 词典 是 谁 的？|zhè běn rì yǔ cí diǎn shì shéi de?|Whose Japanese dictionary is this?
他 在 宿舍 学 日语。|tā zài sù shè xué rì yǔ.|He is studying Japanese in the dormitory.
你 学 英语 吗？|nǐ xué yīng yǔ ma?|Do you study English?
我 的 英语 书 在 哪儿？|wǒ de yīng yǔ shū zài nǎ ér?|Where is my English book?
英语 老师 在 图书馆。|yīng yǔ lǎo shī zài tú shū guǎn.|The English teacher is in the library.
那 本 英语 杂志 是 我 的。|nà běn yīng yǔ zá zhì shì wǒ de.|That English magazine is mine.
他 不 会 说 英语。|tā bú huì shuō yīng yǔ.|He cannot speak English.
你 会 说 法语 吗？|nǐ huì shuō fǎ yǔ ma?|Can you speak French?
法语 词典 在 宿舍。|fǎ yǔ cí diǎn zài sù shè.|The French dictionary is in the dormitory.
我 不 学 法语，我 学 汉语。|wǒ bù xué fǎ yǔ, wǒ xué hàn yǔ.|I do not study French, I study Chinese.
谁 是 你 的 法语 老师？|shéi shì nǐ de fǎ yǔ lǎo shī?|Who is your French teacher?
这 本 法语 书 很 好。|zhè běn fǎ yǔ shū hěn hǎo.|This French book is good.
我 同学 也 学 韩语。|wǒ tóng xué yě xué hán yǔ.|My classmate studies Korean too.
这 是 韩语 杂志 吗？|zhè shì hán yǔ zá zhì ma?|Is this a Korean magazine?
他 不 会 说 韩语。|tā bú huì shuō hán yǔ.|He cannot speak Korean.
韩语 词典 在 图书馆。|hán yǔ cí diǎn zài tú shū guǎn.|The Korean dictionary is in the library.
这 个 用 韩语 叫 什么？|zhè gè yòng hán yǔ jiào shén me?|What is this called in Korean?
你 的 课本 在 这儿。|nǐ de kè běn zài zhè ér.|Your textbook is here.
这 本 课本 是 我 同屋 的。|zhè běn kè běn shì wǒ tóng wū de.|This textbook is my roommate's.
对不起，我 没有 课本。|duì bu qǐ, wǒ méi yǒu kè běn.|Sorry, I do not have a textbook.
图书馆 有 什么 杂志？|tú shū guǎn yǒu shén me zá zhì?|What magazines does the library have?
你 的 杂志 在 左边。|nǐ de zá zhì zài zuǒ bian.|Your magazine is on the left.
你 听 什么 音乐？|nǐ tīng shén me yīn yuè?|What music do you listen to?
这 就是 我 的 书。|zhè jiù shì wǒ de shū.|This is exactly my book.
他 就是 我 同屋。|tā jiù shì wǒ tóng wū.|He is the one who is my roommate.
那 就是 教学+楼。|nà jiù shì jiào xué lóu.|That is the teaching building right there.
我 就是 陈 老师。|wǒ jiù shì chén lǎo shī.|I am Teacher Chen.
你 的 书包 在 那儿。|nǐ de shū bāo zài nà ér.|Your schoolbag is over there.
教学+楼 在 左边。|jiào xué lóu zài zuǒ bian.|The teaching building is on the left.
我 不 知道 教学+楼 在 哪儿。|wǒ bù zhī dào jiào xué lóu zài nǎ ér.|I do not know where the teaching building is.
教学+楼 的 右边 是 图书馆。|jiào xué lóu de yòu bian shì tú shū guǎn.|To the right of the teaching building is the library.
图书馆 在 宿舍 的 北边。|tú shū guǎn zài sù shè de běi bian.|The library is to the north of the dormitory.
北边 是 什么 楼？|běi bian shì shén me lóu?|What building is on the north side?
教学+楼 不 在 北边。|jiào xué lóu bú zài běi bian.|The teaching building is not on the north side.
我们 学校 在 北边。|wǒ men xué xiào zài běi bian.|Our school is on the north side.
左边 的 楼 是 宿舍。|zuǒ bian de lóu shì sù shè.|The building on the left is the dormitory.
左边 那 个 人 是 谁？|zuǒ bian nà gè rén shì shéi?|Who is that person on the left?
右边 是 什么？|yòu bian shì shén me?|What is on the right?
右边 的 同学 叫 什么？|yòu bian de tóng xué jiào shén me?|What is the classmate on the right called?
请问，宿舍 在 哪儿？|qǐng wèn, sù shè zài nǎ ér?|Excuse me, where is the dormitory?
请问，您 是 医生 吗？|qǐng wèn, nín shì yī shēng ma?|Excuse me, are you a doctor?
请问，这 是 教学+楼 吗？|qǐng wèn, zhè shì jiào xué lóu ma?|Excuse me, is this the teaching building?
请问，这 是 谁 的 书？|qǐng wèn, zhè shì shéi de shū?|Excuse me, whose book is this?
对不起，老师 不 在。|duì bu qǐ, lǎo shī bú zài.|Sorry, the teacher is not here.
对不起，我 不+是 老师。|duì bu qǐ, wǒ bú shì lǎo shī.|Sorry, I am not a teacher.
没关系，我 有 词典。|méi guān xi, wǒ yǒu cí diǎn.|It is all right, I have a dictionary.
没关系，我 在 这儿 休息。|méi guān xi, wǒ zài zhè ér xiū xi.|It is all right, I will rest here.
没关系，我们 都 不 忙。|méi guān xi, wǒ men dōu bù máng.|It does not matter, none of us is busy.
没关系，我 不 累。|méi guān xi, wǒ bú lèi.|It is all right, I am not tired.
不用谢，休息 吧。|bú yòng xiè, xiū xi ba.|You are welcome, have a rest.
不用谢，这 是 你 的 书。|bú yòng xiè, zhè shì nǐ de shū.|You are welcome, this is your book.
不用谢，我 也 要 去 图书馆。|bú yòng xiè, wǒ yě yào qù tú shū guǎn.|You are welcome, I am going to the library too.
不用谢，我 不 累。|bú yòng xiè, wǒ bú lèi.|You are welcome, I am not tired.
不用谢，我们 是 朋友。|bú yòng xiè, wǒ men shì péng you.|You are welcome, we are friends.
你 不用 去 图书馆。|nǐ bú yòng qù tú shū guǎn.|You do not need to go to the library.
不用，我 有 词典。|bú yòng, wǒ yǒu cí diǎn.|No need, I have a dictionary.
我们 不用 学 英语。|wǒ men bú yòng xué yīng yǔ.|We do not need to study English.
不用，谢谢！|bú yòng, xiè xie!|No need, thank you!
你 不用 知道。|nǐ bú yòng zhī dào.|You do not need to know.
请问，哪边 是 北？|qǐng wèn, nǎ biān shì běi?|Excuse me, which way is north?
南 在 哪儿？|nán zài nǎ ér?|Where is south?
东 在 哪儿？|dōng zài nǎ ér?|Where is east?
西 在 哪儿？|xī zài nǎ ér?|Where is west?
你 知道 哪边 是 东 吗？|nǐ zhī dào nǎ biān shì dōng ma?|Do you know which way is east?
你 知道 哪边 是 西 吗？|nǐ zhī dào nǎ biān shì xī ma?|Do you know which way is west?
我 不 知道 哪边 是 南。|wǒ bù zhī dào nǎ biān shì nán.|I do not know which way is south.
北 在 左边，南 在 右边。|běi zài zuǒ bian, nán zài yòu bian.|North is on the left, south is on the right.
东 在 左边，西 在 右边。|dōng zài zuǒ bian, xī zài yòu bian.|East is on the left, west is on the right.
不要 往 东 走，往 北 走。|bú yào wǎng dōng zǒu, wǎng běi zǒu.|Do not go east, go north.
学校 在 南，宿舍 在 北。|xué xiào zài nán, sù shè zài běi.|The school is in the south, the dormitory is in the north.
请 往 西 走。|qǐng wǎng xī zǒu.|Please go west.
请 往 东 走。|qǐng wǎng dōng zǒu.|Please go east.
请 往 南 走。|qǐng wǎng nán zǒu.|Please go south.
这 是 西，不+是 东。|zhè shì xī, bú shì dōng.|This is west, not east.
宿舍 在 图书馆 的 东北。|sù shè zài tú shū guǎn de dōng běi.|The dormitory is to the northeast of the library.
我 同学 是 东北 人。|wǒ tóng xué shì dōng běi rén.|My classmate is from the Northeast.
他 在 东北 学习。|tā zài dōng běi xué xí.|He studies in the Northeast.
我 没 去过 东北。|wǒ méi qù guo dōng běi.|I have not been to the Northeast.
教学+楼 在 东北，不 在 西北。|jiào xué lóu zài dōng běi, bú zài xī běi.|The teaching building is in the northeast, not in the northwest.
教学+楼 在 图书馆 的 东南。|jiào xué lóu zài tú shū guǎn de dōng nán.|The teaching building is to the southeast of the library.
他 住 在 中国 东南。|tā zhù zài zhōng guó dōng nán.|He lives in the southeast of China.
东南 是 宿舍。|dōng nán shì sù shè.|In the southeast is the dormitory.
图书馆 在 东南 还是 西南？|tú shū guǎn zài dōng nán hái shi xī nán?|Is the library in the southeast or in the southwest?
西北 的 冬天 很 冷。|xī běi de dōng tiān hěn lěng.|Winters in the Northwest are cold.
宿舍 在 图书馆 的 西北。|sù shè zài tú shū guǎn de xī běi.|The dormitory is to the northwest of the library.
我 想 去 西北 玩。|wǒ xiǎng qù xī běi wán.|I want to go to the Northwest for fun.
他 不+是 西北 人。|tā bú shì xī běi rén.|He is not from the Northwest.
公园 在 学校 的 西南。|gōng yuán zài xué xiào de xī nán.|The park is to the southwest of the school.
我 朋友 在 西南 工作。|wǒ péng you zài xī nán gōng zuò.|My friend works in the Southwest.
你 去过 西南 吗？|nǐ qù guo xī nán ma?|Have you been to the Southwest?
宿舍 不 在 西南。|sù shè bú zài xī nán.|The dormitory is not in the southwest.
这儿 不 卖 书。|zhè ér bú mài shū.|They do not sell books here.
他们 卖 笔 吗？|tā men mài bǐ ma?|Do they sell pens?
服务员，这儿 卖 什么？|fú wù yuán, zhè ér mài shén me?|Waiter, what do you sell here?
图书馆 在 哪里？|tú shū guǎn zài nǎ lǐ?|Where is the library?
那 个 服务员 在 哪里？|nà gè fú wù yuán zài nǎ lǐ?|Where is that waiter?
这 不+是 我 的 笔。|zhè bú shì wǒ de bǐ.|This is not my pen.
你 喜欢 哪 支 笔？|nǐ xǐ huan nǎ zhī bǐ?|Which pen do you like?
他 的 职业 是 医生。|tā de zhí yè shì yī shēng.|His profession is doctor.
我 不 喜欢 这 个 职业。|wǒ bù xǐ huan zhè gè zhí yè.|I do not like this profession.
你 喜欢 什么 职业？|nǐ xǐ huan shén me zhí yè?|What profession do you like?
护士 是 很 好 的 职业。|hù shi shì hěn hǎo de zhí yè.|Nursing is a good profession.
演员 这 个 职业 很 累。|yǎn yuán zhè gè zhí yè hěn lèi.|Acting is a tiring profession.
那 个 护士 叫 什么 名字？|nà gè hù shi jiào shén me míng zi?|What is that nurse's name?
护士 在 工作。|hù shi zài gōng zuò.|The nurse is working.
我 奶奶 以前 是 护士。|wǒ nǎi nai yǐ qián shì hù shi.|My grandmother used to be a nurse.
你 是 护士 还是 医生？|nǐ shì hù shi hái shi yī shēng?|Are you a nurse or a doctor?
陈 大夫 在 哪里 工作？|chén dài fu zài nǎ lǐ gōng zuò?|Where does Doctor Chen work?
大夫，我 爸爸 好 吗？|dài fu, wǒ bà ba hǎo ma?|Doctor, is my dad all right?
这 位 大夫 很 好。|zhè wèi dài fu hěn hǎo.|This doctor is very good.
我 哥哥 也 是 大夫。|wǒ gē ge yě shì dài fu.|My older brother is a doctor too.
大夫 很 忙，也 很 累。|dài fu hěn máng, yě hěn lèi.|The doctor is busy and tired too.
我 爸爸 是 军人。|wǒ bà ba shì jūn rén.|My dad is a soldier.
那 个 军人 叫 什么 名字？|nà gè jūn rén jiào shén me míng zi?|What is that soldier's name?
他 不+是 军人。|tā bú shì jūn rén.|He is not a soldier.
军人 住 在 哪里？|jūn rén zhù zài nǎ lǐ?|Where do the soldiers live?
弟弟 想 做 军人。|dì di xiǎng zuò jūn rén.|My younger brother wants to be a soldier.
他 是 飞行员 吗？|tā shì fēi xíng yuán ma?|Is he a pilot?
飞行员 的 工作 很 累。|fēi xíng yuán de gōng zuò hěn lèi.|A pilot's work is tiring.
她 男+朋友 也 是 飞行员。|tā nán péng you yě shì fēi xíng yuán.|Her boyfriend is a pilot too.
那 个 飞行员 喜欢 喝 咖啡。|nà gè fēi xíng yuán xǐ huan hē kā fēi.|That pilot likes drinking coffee.
这 个 飞行员 住 在 美国。|zhè gè fēi xíng yuán zhù zài měi guó.|This pilot lives in the United States.
我 朋友 想 做 演员。|wǒ péng you xiǎng zuò yǎn yuán.|My friend wants to be an actor.
他 是 演员，也 是 音乐家。|tā shì yǎn yuán, yě shì yīn yuè jiā.|He is an actor and a musician too.
这 个 演员 没有 工作。|zhè gè yǎn yuán méi yǒu gōng zuò.|This actor does not have a job.
她 是 明星 吗？|tā shì míng xīng ma?|Is she a star?
那 个 明星 住 在 哪里？|nà gè míng xīng zhù zài nǎ lǐ?|Where does that star live?
我 不 认识 这 个 明星。|wǒ bú rèn shi zhè gè míng xīng.|I do not know this star.
妹妹 想 做 明星。|mèi mei xiǎng zuò míng xīng.|My younger sister wants to be a star.
大家 都 爱 这 个 明星。|dà jiā dōu ài zhè gè míng xīng.|Everyone loves this star.
你 喜欢 哪 个 音乐家？|nǐ xǐ huan nǎ gè yīn yuè jiā?|Which musician do you like?
这 位 音乐家 住 在 法国。|zhè wèi yīn yuè jiā zhù zài fǎ guó.|This musician lives in France.
我 同屋 是 音乐家。|wǒ tóng wū shì yīn yuè jiā.|My roommate is a musician.
他 不+是 音乐家，他 是 演员。|tā bú shì yīn yuè jiā, tā shì yǎn yuán.|He is not a musician, he is an actor.
农夫 在 工作。|nóng fū zài gōng zuò.|The farmer is working.
他 爷爷 是 农夫。|tā yé ye shì nóng fū.|His grandfather is a farmer.
农夫 有 两 只 狗。|nóng fū yǒu liǎng zhī gǒu.|The farmer has two dogs.
那 个 农夫 没有 车。|nà gè nóng fū méi yǒu chē.|That farmer does not have a car.
农夫 喜欢 他 的 工作。|nóng fū xǐ huan tā de gōng zuò.|The farmer likes his work.
服务员，我 要 一 杯 茶。|fú wù yuán, wǒ yào yì bēi chá.|Waiter, I would like a cup of tea.
我 弟弟 在 餐厅 做 服务员。|wǒ dì di zài cān tīng zuò fú wù yuán.|My younger brother works as a waiter in a restaurant.
这儿 没有 服务员。|zhè ér méi yǒu fú wù yuán.|There are no waiters here.
你 认识 那 个 拳击手 吗？|nǐ rèn shi nà gè quán jī shǒu ma?|Do you know that boxer?
我 哥哥 喜欢 这 个 拳击手。|wǒ gē ge xǐ huan zhè gè quán jī shǒu.|My older brother likes this boxer.
她 男+朋友 是 拳击手。|tā nán péng you shì quán jī shǒu.|Her boyfriend is a boxer.
拳击手 在 休息。|quán jī shǒu zài xiū xi.|The boxer is resting.
他 想 做 拳击手。|tā xiǎng zuò quán jī shǒu.|He wants to be a boxer.
我们 的 厨师 很 好。|wǒ men de chú shī hěn hǎo.|Our cook is very good.
厨师 的 工作 很 累。|chú shī de gōng zuò hěn lèi.|A cook's work is tiring.
你 想 做 厨师 吗？|nǐ xiǎng zuò chú shī ma?|Do you want to be a chef?
这 位 厨师 叫 什么 名字？|zhè wèi chú shī jiào shén me míng zi?|What is this chef's name?
厨师 去 买 水果 了。|chú shī qù mǎi shuǐ guǒ le.|The cook has gone to buy fruit.
我 不 认识 那 位 先生。|wǒ bú rèn shi nà wèi xiān sheng.|I do not know that gentleman.
你们 认识 吗？|nǐ men rèn shi ma?|Do you know each other?
我 很 高兴 认识 您。|wǒ hěn gāo xìng rèn shi nín.|I am very glad to meet you.
爸爸 今天 不 高兴。|bà ba jīn tiān bù gāo xìng.|Dad is not happy today.
你 为什么 不 高兴？|nǐ wèi shén me bù gāo xìng?|Why are you unhappy?
她 收到 花，很 高兴。|tā shōu dào huā, hěn gāo xìng.|She received flowers and is happy.
见到 你 很 高兴。|jiàn dào nǐ hěn gāo xìng.|I am glad to see you.
我 来 介绍 一下。|wǒ lái jiè shào yí xià.|Let me introduce you.
你 给 我们 介绍 一下 吧。|nǐ gěi wǒ men jiè shào yí xià ba.|Introduce us, please.
他 介绍 他 的 学校。|tā jiè shào tā de xué xiào.|He introduces his school.
朋友 介绍 我 来 这儿 工作。|péng you jiè shào wǒ lái zhè ér gōng zuò.|A friend recommended me for work here.
请问 您 贵姓？|qǐng wèn nín guì xìng?|May I ask your surname?
老师，您 贵姓？|lǎo shī, nín guì xìng?|What is your surname, teacher?
您 贵姓？您 是 记者 吗？|nín guì xìng? nín shì jì zhě ma?|What is your surname? Are you a journalist?
大夫，您 贵姓？|dài fu, nín guì xìng?|What is your surname, doctor?
我 姓 陈，你 呢？|wǒ xìng chén, nǐ ne?|My surname is Chen, and yours?
他 不 姓 王。|tā bú xìng wáng.|His surname is not Wang.
那 个 记者 姓 什么？|nà gè jì zhě xìng shén me?|What is that journalist's surname?
你 男+朋友 姓 什么？|nǐ nán péng you xìng shén me?|What is your boyfriend's surname?
先生，请 进。|xiān sheng, qǐng jìn.|Please come in, sir.
王 先生 是 律师。|wáng xiān sheng shì lǜ shī.|Mr. Wang is a lawyer.
先生，您 要 喝 什么？|xiān sheng, nín yào hē shén me?|Sir, what would you like to drink?
那 位 先生 姓 王。|nà wèi xiān sheng xìng wáng.|That gentleman's surname is Wang.
他 是 有名 的 记者。|tā shì yǒu míng de jì zhě.|He is a famous journalist.
记者 每天 都 很 忙。|jì zhě měi tiān dōu hěn máng.|Journalists are busy every day.
记者 在 外面 等 您。|jì zhě zài wài miàn děng nín.|The journalist is waiting for you outside.
我 可以 问 你 吗？|wǒ kě yǐ wèn nǐ ma?|May I ask you?
你 去 问 妈妈 吧。|nǐ qù wèn mā ma ba.|Go and ask Mom.
他 问 我 几 点 上课。|tā wèn wǒ jǐ diǎn shàng kè.|He asks me what time class starts.
我 可以 进 你 的 宿舍 吗？|wǒ kě yǐ jìn nǐ de sù shè ma?|May I enter your dormitory room?
他们 进 餐厅 了。|tā men jìn cān tīng le.|They went into the canteen.
你 不 可以 进 厨房。|nǐ bù kě yǐ jìn chú fáng.|You may not go into the kitchen.
妹妹 进 商店 了。|mèi mei jìn shāng diàn le.|My younger sister went into the shop.
你们 都 进来 吧。|nǐ men dōu jìn lai ba.|Come in, all of you.
谁 进来 了？|shéi jìn lai le?|Who came in?
外面 冷，快 进来！|wài miàn lěng, kuài jìn lai!|It is cold outside, come in quickly!
他 没 进来。|tā méi jìn lai.|He did not come in.
学生 可以 进来 吗？|xué sheng kě yǐ jìn lai ma?|May the students come in?
你 吃+饭 了 吗？|nǐ chī fàn le ma?|Have you eaten?
你 喜欢 看+书 吗？|nǐ xǐ huan kàn shū ma?|Do you like reading?
上午 她 在 宿舍 看+书。|shàng wǔ tā zài sù shè kàn shū.|In the morning she reads in the dormitory.
昨天 天气 很 好。|zuó tiān tiān qì hěn hǎo.|The weather was good yesterday.
昨天 你 做 什么 了？|zuó tiān nǐ zuò shén me le?|What did you do yesterday?
我 昨天 没 去 学校。|wǒ zuó tiān méi qù xué xiào.|I did not go to school yesterday.
昨天 上午 他 在 学校。|zuó tiān shàng wǔ tā zài xué xiào.|He was at school yesterday morning.
昨天 是 我 的 生日。|zuó tiān shì wǒ de shēng rì.|Yesterday was my birthday.
你 上午 有 时间 吗？|nǐ shàng wǔ yǒu shí jiān ma?|Do you have time in the morning?
上午 我们 学 汉语。|shàng wǔ wǒ men xué hàn yǔ.|We study Chinese in the morning.
明天 上午 他 来 吗？|míng tiān shàng wǔ tā lái ma?|Is he coming tomorrow morning?
中午 我们 去 餐厅 吃+饭。|zhōng wǔ wǒ men qù cān tīng chī fàn.|At noon we go to the canteen to eat.
今天 中午 我 没 休息。|jīn tiān zhōng wǔ wǒ méi xiū xi.|I did not rest at noon today.
你们 中午 几 点 吃+饭？|nǐ men zhōng wǔ jǐ diǎn chī fàn?|What time do you eat at midday?
明天 中午 见！|míng tiān zhōng wǔ jiàn!|See you at noon tomorrow!
他 中午 在 学校 吃+饭。|tā zhōng wǔ zài xué xiào chī fàn.|He eats at school at noon.
下午 我 没有 课。|xià wǔ wǒ méi yǒu kè.|I do not have classes in the afternoon.
你 下午 来 我 宿舍 吧。|nǐ xià wǔ lái wǒ sù shè ba.|Come to my dormitory in the afternoon.
今天 下午 他 很 忙。|jīn tiān xià wǔ tā hěn máng.|He is busy this afternoon.
昨天 下午 下雨 了。|zuó tiān xià wǔ xià yǔ le.|It rained yesterday afternoon.
你 会 说 几 种 语言？|nǐ huì shuō jǐ zhǒng yǔ yán?|How many languages can you speak?
他 是 语言 老师。|tā shì yǔ yán lǎo shī.|He is a language teacher.
学 语言 很 有意思。|xué yǔ yán hěn yǒu yì si.|Learning languages is interesting.
你 喜欢 学习 语言 吗？|nǐ xǐ huan xué xí yǔ yán ma?|Do you like studying languages?
这 是 什么 语言？|zhè shì shén me yǔ yán?|What language is this?
我们 学院 很 大。|wǒ men xué yuàn hěn dà.|Our college is big.
这 个 学院 有 多少 老师？|zhè gè xué yuàn yǒu duō shao lǎo shī?|How many teachers does this college have?
语言 学院 在 哪儿？|yǔ yán xué yuàn zài nǎ ér?|Where is the language institute?
他 在 音乐 学院 学习。|tā zài yīn yuè xué yuàn xué xí.|He studies at a music college.
你 去过 加拿大 吗？|nǐ qù guo jiā ná dà ma?|Have you been to Canada?
加拿大 的 冬天 很 冷。|jiā ná dà de dōng tiān hěn lěng.|Winters in Canada are cold.
她 在 加拿大 学习。|tā zài jiā ná dà xué xí.|She studies in Canada.
我 男+朋友 是 加拿大 人。|wǒ nán péng you shì jiā ná dà rén.|My boyfriend is Canadian.
他们 从 加拿大 来。|tā men cóng jiā ná dà lái.|They come from Canada.
那 个 女 学生 是 谁？|nà gè nǚ xué sheng shì shéi?|Who is that female student?
我们 的 老师 是 女 的。|wǒ men de lǎo shī shì nǚ de.|Our teacher is a woman.
这儿 有 两 个 女 服务员。|zhè ér yǒu liǎng gè nǚ fú wù yuán.|There are two waitresses here.
他 有 女 朋友 吗？|tā yǒu nǚ péng you ma?|Does he have a girlfriend?
我们 坐 这儿 吧。|wǒ men zuò zhè ér ba.|Let's sit here.
谢谢 您，老师！|xiè xie nín, lǎo shī!|Thank you, teacher!
谢谢，不用 了。|xiè xie, bú yòng le.|Thank you, there is no need.
谢谢 大家！|xiè xie dà jiā!|Thank you, everyone!
我 很 好，谢谢！|wǒ hěn hǎo, xiè xie!|I am fine, thank you!
谢谢 你 的 礼物。|xiè xie nǐ de lǐ wù.|Thank you for your present.
再见，谢谢 您！|zài jiàn, xiè xie nín!|Goodbye, thank you!
陈 小姐，再见！|chén xiǎo jiě, zài jiàn!|Goodbye, Miss Chen!
妈妈，再见！|mā ma, zài jiàn!|Goodbye, Mom!
再见，下 个 星期 见！|zài jiàn, xià gè xīng qī jiàn!|Goodbye, see you next week!
请 再 来！|qǐng zài lái!|Please come again!
我们 明天 再 说 吧。|wǒ men míng tiān zài shuō ba.|Let's talk again tomorrow.
再 喝 一 杯 茶 吧。|zài hē yì bēi chá ba.|Have another cup of tea.
小姐，请 坐。|xiǎo jiě, qǐng zuò.|Please sit down, miss.
王 小姐 在 吗？|wáng xiǎo jiě zài ma?|Is Miss Wang in?
小姐，这 是 您 的 咖啡。|xiǎo jiě, zhè shì nín de kā fēi.|Miss, this is your coffee.
这 位 小姐 姓 什么？|zhè wèi xiǎo jiě xìng shén me?|What is this young lady's surname?
图书馆 在 三 层。|tú shū guǎn zài sān céng.|The library is on the third floor.
你 住 几 层？|nǐ zhù jǐ céng?|Which floor do you live on?
语言 学院 在 五 层。|yǔ yán xué yuàn zài wǔ céng.|The language institute is on the fifth floor.
王 老师 住 八 号 楼。|wáng lǎo shī zhù bā hào lóu.|Teacher Wang lives in building number eight.
请问，六 号 房间 在 哪儿？|qǐng wèn, liù hào fáng jiān zài nǎ ér?|Excuse me, where is room number six?
太 晚 了，睡觉 吧。|tài wǎn le, shuì jiào ba.|It is too late, go to sleep.
他 昨天 来 得 很 晚。|tā zuó tiān lái de hěn wǎn.|He came late yesterday.
你 为什么 来 晚 了？|nǐ wèi shén me lái wǎn le?|Why are you late?
今天 太 晚 了，明天 去 吧。|jīn tiān tài wǎn le, míng tiān qù ba.|It is too late today, go tomorrow.
我 住 二 号 楼。|wǒ zhù èr hào lóu.|I live in building number two.
二 层 有 商店。|èr céng yǒu shāng diàn.|There is a shop on the second floor.
现在 十 二 点。|xiàn zài shí èr diǎn.|It is twelve o'clock now.
四 号 楼 在 那儿。|sì hào lóu zài nà ér.|Building number four is over there.
四 个 学生 在 图书馆。|sì gè xué sheng zài tú shū guǎn.|Four students are in the library.
现在 四 点。|xiàn zài sì diǎn.|It is four o'clock now.
他 有 五 本 词典。|tā yǒu wǔ běn cí diǎn.|He has five dictionaries.
我 有 六 本 书。|wǒ yǒu liù běn shū.|I have six books.
明天 六 点 见！|míng tiān liù diǎn jiàn!|See you at six tomorrow!
他 住 在 六 层。|tā zhù zài liù céng.|He lives on the sixth floor.
现在 七 点。|xiàn zài qī diǎn.|It is seven o'clock now.
七 个 学生 在 学习 汉语。|qī gè xué sheng zài xué xí hàn yǔ.|Seven students are studying Chinese.
宿舍 在 七 层。|sù shè zài qī céng.|The dormitory is on the seventh floor.
我 早上 七 点 吃+饭。|wǒ zǎo shang qī diǎn chī fàn.|I eat at seven in the morning.
妹妹 七 岁 了。|mèi mei qī suì le.|My younger sister is seven years old now.
现在 八 点 了。|xiàn zài bā diǎn le.|It is eight o'clock already.
这儿 有 八 张 桌子。|zhè ér yǒu bā zhāng zhuō zi.|There are eight tables here.
餐厅 八 点 开 门。|cān tīng bā diǎn kāi mén.|The canteen opens at eight.
弟弟 今年 八 岁。|dì di jīn nián bā suì.|My younger brother is eight years old this year.
我 住 在 九 层。|wǒ zhù zài jiǔ céng.|I live on the ninth floor.
现在 九 点。|xiàn zài jiǔ diǎn.|It is nine o'clock now.
我们 有 九 个 老师。|wǒ men yǒu jiǔ gè lǎo shī.|We have nine teachers.
商店 晚上 九 点 关 门。|shāng diàn wǎn shang jiǔ diǎn guān mén.|The shop closes at nine in the evening.
这儿 有 十 本 书。|zhè ér yǒu shí běn shū.|There are ten books here.
我 买 十 个 苹果。|wǒ mǎi shí gè píng guǒ.|I am buying ten apples.
图书馆 十 点 开 门。|tú shū guǎn shí diǎn kāi mén.|The library opens at ten.
我 妹妹 今年 十 岁。|wǒ mèi mei jīn nián shí suì.|My younger sister is ten years old this year.
这 个 楼 有 一 百 个 房间。|zhè gè lóu yǒu yì bǎi gè fáng jiān.|This building has a hundred rooms.
我 有 一 百 本 书。|wǒ yǒu yì bǎi běn shū.|I have a hundred books.
这 件 衣服 三 百 块。|zhè jiàn yī fu sān bǎi kuài.|This piece of clothing costs three hundred yuan.
我们 学院 有 四 百 个 留学生。|wǒ men xué yuàn yǒu sì bǎi gè liú xué shēng.|Our college has four hundred international students.
他 住 三 零 二 号。|tā zhù sān líng èr hào.|He lives in number 302.
我 的 房间 是 六 零 五 号。|wǒ de fáng jiān shì liù líng wǔ hào.|My room is number 605.
外面 零 度，很 冷。|wài miàn líng dù, hěn lěng.|It is zero degrees outside, very cold.
请问，四 零 八 号 在 哪儿？|qǐng wèn, sì líng bā hào zài nǎ ér?|Excuse me, where is number 408?
我们 学院 有 一 百 零 八 个 学生。|wǒ men xué yuàn yǒu yì bǎi líng bā gè xué sheng.|Our college has one hundred and eight students.
你 会 游泳 吗？|nǐ huì yóu yǒng ma?|Can you swim?
夏天 我们 去 河边 游泳。|xià tiān wǒ men qù hé biān yóu yǒng.|In summer we go swimming by the river.
你 看过 京剧 吗？|nǐ kàn guo jīng jù ma?|Have you seen Peking opera?
我 不 喜欢 京剧。|wǒ bù xǐ huan jīng jù.|I do not like Peking opera.
她 会 唱 京剧。|tā huì chàng jīng jù.|She can sing Peking opera.
我们 周末 去 看 京剧 吧。|wǒ men zhōu mò qù kàn jīng jù ba.|Let's go to see Peking opera at the weekend.
他 是 京剧 演员。|tā shì jīng jù yǎn yuán.|He is a Peking opera actor.
爸爸 在 厨房 做+饭。|bà ba zài chú fáng zuò fàn.|Dad is cooking in the kitchen.
我们 的 厨房 很 小。|wǒ men de chú fáng hěn xiǎo.|Our kitchen is small.
厨房 里 有 什么？|chú fáng lǐ yǒu shén me?|What is there in the kitchen?
猫 在 厨房 睡觉。|māo zài chú fáng shuì jiào.|The cat is sleeping in the kitchen.
河边 有 很 多 花。|hé biān yǒu hěn duō huā.|There are many flowers by the river.
周末 河边 人 很 多。|zhōu mò hé biān rén hěn duō.|There are many people by the river at the weekend.
爷爷 喜欢 坐 在 河边。|yé ye xǐ huan zuò zài hé biān.|Grandpa likes sitting by the river.
你 喜欢 爬山 吗？|nǐ xǐ huan pá shān ma?|Do you like hiking?
爬山 很 累。|pá shān hěn lèi.|Climbing mountains is tiring.
我们 明天 一起 去 爬山 吧。|wǒ men míng tiān yì qǐ qù pá shān ba.|Let's go hiking together tomorrow.
天气 太 冷，我 不 想 爬山。|tiān qì tài lěng, wǒ bù xiǎng pá shān.|The weather is too cold, I do not want to go hiking.
爬山 很 有意思，也 很 累。|pá shān hěn yǒu yì si, yě hěn lèi.|Hiking is interesting, and tiring too.
你 想 唱 什么？|nǐ xiǎng chàng shén me?|What do you want to sing?
我 唱，你 听。|wǒ chàng, nǐ tīng.|I sing, you listen.
妈妈 看 着 我 笑。|mā ma kàn zhe wǒ xiào.|Mom looks at me and smiles.
别 笑 了！|bié xiào le!|Stop laughing!
爷爷 笑 了。|yé ye xiào le.|Grandpa smiled.
你 为什么 笑？|nǐ wèi shén me xiào?|Why are you laughing?
她 笑 得 很 开心。|tā xiào de hěn kāi xīn.|She is laughing happily.
画画 很 有意思。|huà huà hěn yǒu yì si.|Drawing is interesting.
我 不 会 画画。|wǒ bú huì huà huà.|I cannot draw.
妹妹 在 房间 里 画画。|mèi mei zài fáng jiān lǐ huà huà.|My younger sister is drawing in her room.
你 喜欢 画画 还是 唱+歌？|nǐ xǐ huan huà huà hái shi chàng gē?|Do you like drawing or singing?
周末 我 在 公园 画画。|zhōu mò wǒ zài gōng yuán huà huà.|I paint in the park at the weekend.
妈妈 生病 了，在 休息。|mā ma shēng bìng le, zài xiū xi.|Mom is ill and is resting.
你 生病 了 吗？|nǐ shēng bìng le ma?|Are you ill?
猫 生病 了。|māo shēng bìng le.|The cat is ill.
老师 生病 了，今天 不 上课。|lǎo shī shēng bìng le, jīn tiān bú shàng kè.|The teacher is ill, there is no class today.
他 昨天 生病 了。|tā zuó tiān shēng bìng le.|He fell ill yesterday.
你 觉得 怎么样？|nǐ jué de zěn me yàng?|What do you think?
我 觉得 很 累。|wǒ jué de hěn lèi.|I feel tired.
妈妈 觉得 这 件 衣服 很 好看。|mā ma jué de zhè jiàn yī fu hěn hǎo kàn.|Mom thinks this piece of clothing is pretty.
你 觉得 冷 吗？|nǐ jué de lěng ma?|Do you feel cold?
他 觉得 游泳 很 有意思。|tā jué de yóu yǒng hěn yǒu yì si.|He thinks swimming is fun.
这 个 苹果 怎么样？|zhè gè píng guǒ zěn me yàng?|How is this apple?
他 的 汉语 怎么样？|tā de hàn yǔ zěn me yàng?|How is his Chinese?
周末 去 爬山，怎么样？|zhōu mò qù pá shān, zěn me yàng?|How about going hiking at the weekend?
你 爷爷 现在 怎么样？|nǐ yé ye xiàn zài zěn me yàng?|How is your grandfather now?
你 今天 开心 吗？|nǐ jīn tiān kāi xīn ma?|Are you happy today?
妹妹 玩 得 很 开心。|mèi mei wán de hěn kāi xīn.|My younger sister is having a great time.
他 不 开心。|tā bù kāi xīn.|He is not happy.
祝 你 每天 都 开心！|zhù nǐ měi tiān dōu kāi xīn!|I wish you happiness every day!
你 的 名字 很 好听。|nǐ de míng zi hěn hǎo tīng.|Your name sounds nice.
京剧 好听 吗？|jīng jù hǎo tīng ma?|Does Peking opera sound nice?
爷爷 唱 得 很 好听。|yé ye chàng de hěn hǎo tīng.|Grandpa sings beautifully.
这 个 音乐 真 好听！|zhè gè yīn yuè zhēn hǎo tīng!|This music is so pleasant to hear!
这 件 衣服 好看 吗？|zhè jiàn yī fu hǎo kàn ma?|Is this piece of clothing pretty?
你 的 衣服 真 好看！|nǐ de yī fu zhēn hǎo kàn!|Your clothes are so pretty!
她 画 的 花 很 好看。|tā huà de huā hěn hǎo kàn.|The flowers she draws are pretty.
你 妈妈 很 好看。|nǐ mā ma hěn hǎo kàn.|Your mom is good-looking.
水果 都 很 甜。|shuǐ guǒ dōu hěn tián.|The fruit is all sweet.
蛋糕 甜 吗？|dàn gāo tián ma?|Is the cake sweet?
我 不 喜欢 甜 的 咖啡。|wǒ bù xǐ huan tián de kā fēi.|I do not like sweet coffee.
今天 的 天 很 蓝。|jīn tiān de tiān hěn lán.|The sky is blue today.
他 生病 三 天 了。|tā shēng bìng sān tiān le.|He has been ill for three days.
明天 天气 怎么样？|míng tiān tiān qì zěn me yàng?|How will the weather be tomorrow?
他 每天 工作 八 个 小时。|tā měi tiān gōng zuò bā gè xiǎo shí.|He works eight hours every day.
我 睡 了 十 个 小时。|wǒ shuì le shí gè xiǎo shí.|I slept for ten hours.
我们 玩 了 两 个 小时。|wǒ men wán le liǎng gè xiǎo shí.|We played for two hours.
我 等 了 你 一 个 小时！|wǒ děng le nǐ yí gè xiǎo shí!|I waited an hour for you!
一 天 有 二 十 四 个 小时。|yì tiān yǒu èr shí sì gè xiǎo shí.|A day has twenty-four hours.
你 热 吗？|nǐ rè ma?|Are you hot?
我 觉得 很 热。|wǒ jué de hěn rè.|I feel hot.
热 茶 很 好喝。|rè chá hěn hǎo hē.|Hot tea is tasty.
外面 太 热 了。|wài miàn tài rè le.|It is too hot outside.
我 的 衣服 是 蓝 的。|wǒ de yī fu shì lán de.|My clothes are blue.
白云 真 好看！|bái yún zhēn hǎo kàn!|The white clouds are so pretty!
你 看，白云 很 大！|nǐ kàn, bái yún hěn dà!|Look, the white cloud is big!
妹妹 画 了 三 朵 白云。|mèi mei huà le sān duǒ bái yún.|My younger sister drew three white clouds.
河边 的 天 很 蓝，白云 很 多。|hé biān de tiān hěn lán, bái yún hěn duō.|By the river the sky is blue and there are many white clouds.
谁 吃 了 我 的 蛋糕？|shéi chī le wǒ de dàn gāo?|Who ate my cake?
我 会 做 蛋糕。|wǒ huì zuò dàn gāo.|I can make cakes.
谁 关 的 门？|shéi guān de mén?|Who closed the door?
别 关 灯，我 在 看+书。|bié guān dēng, wǒ zài kàn shū.|Do not turn off the light, I am reading.
图书馆 几 点 关 门？|tú shū guǎn jǐ diǎn guān mén?|What time does the library close?
门 关 了 吗？|mén guān le ma?|Is the door closed?
你 会 开+车 吗？|nǐ huì kāi chē ma?|Can you drive?
别 开+车，外面 下雪 了。|bié kāi chē, wài miàn xià xuě le.|Do not drive, it is snowing outside.
他 每天 开+车 三 个 小时。|tā měi tiān kāi chē sān gè xiǎo shí.|He drives for three hours every day.
我 想 学 开+车。|wǒ xiǎng xué kāi chē.|I want to learn to drive.
你 在 听 什么？|nǐ zài tīng shén me?|What are you listening to?
他 上课 不 听 老师 说。|tā shàng kè bù tīng lǎo shī shuō.|He does not listen to the teacher in class.
妈妈 喜欢 听 我 唱+歌。|mā ma xǐ huan tīng wǒ chàng gē.|Mom likes listening to me sing.
你 闻 一下，香 吗？|nǐ wén yí xià, xiāng ma?|Smell it, does it smell good?
我 喜欢 闻 花。|wǒ xǐ huan wén huā.|I like smelling flowers.
猫 在 闻 我 的 衣服。|māo zài wén wǒ de yī fu.|The cat is smelling my clothes.
你 闻，蛋糕 好 了！|nǐ wén, dàn gāo hǎo le!|Smell that, the cake is ready!
别 闻 那 个！|bié wén nà gè!|Do not smell that!
老师 在 写 字。|lǎo shī zài xiě zì.|The teacher is writing characters.
我 会 写 一点 汉字。|wǒ huì xiě yì diǎn hàn zì.|I can write a few Chinese characters.
你 的 作业 写 完 了 吗？|nǐ de zuò yè xiě wán le ma?|Have you finished writing your homework?
妈妈 在 找 你。|mā ma zài zhǎo nǐ.|Mom is looking for you.
我 找 陈 老师。|wǒ zhǎo chén lǎo shī.|I am looking for Teacher Chen.
你 在 找 什么？|nǐ zài zhǎo shén me?|What are you looking for?
我 在 找 我 的 课本。|wǒ zài zhǎo wǒ de kè běn.|I am looking for my textbook.
弟弟 在 找 他 的 球。|dì di zài zhǎo tā de qiú.|My younger brother is looking for his ball.
你 需要 休息 一下。|nǐ xū yào xiū xi yí xià.|You need to rest a bit.
我 不 需要 词典。|wǒ bù xū yào cí diǎn.|I do not need a dictionary.
妈妈 需要 一点 时间。|mā ma xū yào yì diǎn shí jiān.|Mom needs a little time.
明天 你 能 来 上课 吗？|míng tiān nǐ néng lái shàng kè ma?|Can you come to class tomorrow?
我 生病 了，不 能 去。|wǒ shēng bìng le, bù néng qù.|I am ill and cannot go.
她 唱+歌 很 好听。|tā chàng gē hěn hǎo tīng.|Her singing is pleasant to hear.
我 不 会 唱+歌。|wǒ bú huì chàng gē.|I cannot sing.
下课 以后 我们 去 唱+歌 吧。|xià kè yǐ hòu wǒ men qù chàng gē ba.|Let's go and sing after class.
你 喝 可乐 还是 茶？|nǐ hē kě lè hái shi chá?|Do you drink cola or tea?
别 喝 可乐 了。|bié hē kě lè le.|Stop drinking cola.
我 要 一 杯 可乐。|wǒ yào yì bēi kě lè.|I would like a glass of cola.
可乐 多少 钱？|kě lè duō shao qián?|How much is the cola?
我 不 喜欢 可乐。|wǒ bù xǐ huan kě lè.|I do not like cola.
今天 没有 作业。|jīn tiān méi yǒu zuò yè.|There is no homework today.
作业 太 多 了！|zuò yè tài duō le!|There is too much homework!
弟弟 在 写 作业。|dì di zài xiě zuò yè.|My younger brother is writing his homework.
我 忘 了 带 作业。|wǒ wàng le dài zuò yè.|I forgot to bring my homework.
你 想 看 什么 电影？|nǐ xiǎng kàn shén me diàn yǐng?|What film do you want to watch?
电影 几 点 开始？|diàn yǐng jǐ diǎn kāi shǐ?|What time does the film start?
我 不 喜欢 这 个 电影。|wǒ bù xǐ huan zhè gè diàn yǐng.|I do not like this film.
昨天 的 电影 怎么样？|zuó tiān de diàn yǐng zěn me yàng?|How was yesterday's film?
你 有 狗 吗？|nǐ yǒu gǒu ma?|Do you have a dog?
狗 在 门 外面。|gǒu zài mén wài miàn.|The dog is outside the door.
我 的 狗 很 小。|wǒ de gǒu hěn xiǎo.|My dog is small.
这 个 苹果 太 小 了。|zhè gè píng guǒ tài xiǎo le.|This apple is too small.
我 的 笔 坏 了。|wǒ de bǐ huài le.|My pen is broken.
爸爸 的 车 坏 了。|bà ba de chē huài le.|Dad's car has broken down.
蛋糕 坏 了，别 吃！|dàn gāo huài le, bié chī!|The cake has gone bad, do not eat it!
灯 坏 了。|dēng huài le.|The lamp is broken.
电话 坏 了。|diàn huà huài le.|The telephone is broken.
你 来 得 太 早 了！|nǐ lái de tài zǎo le!|You came too early!
爷爷 每天 很 早 去 公园。|yé ye měi tiān hěn zǎo qù gōng yuán.|Grandpa goes to the park early every day.
时间 还 早，别 走。|shí jiān hái zǎo, bié zǒu.|It is still early, do not go.
明天 早 一点 来。|míng tiān zǎo yì diǎn lái.|Come a little earlier tomorrow.
他 每天 很 早 睡觉。|tā měi tiān hěn zǎo shuì jiào.|He goes to bed early every day.
今天 作业 很 少。|jīn tiān zuò yè hěn shǎo.|There is not much homework today.
他 说 得 很 少。|tā shuō de hěn shǎo.|He speaks little.
冬天 河边 人 很 少。|dōng tiān hé biān rén hěn shǎo.|There are few people by the river in winter.
水 太 少 了。|shuǐ tài shǎo le.|There is too little water.
他 的 朋友 很 少。|tā de péng you hěn shǎo.|He has few friends.
你 有 多少 本 书？|nǐ yǒu duō shao běn shū?|How many books do you have?
这 个 蛋糕 多少 钱？|zhè gè dàn gāo duō shao qián?|How much is this cake?
我 想 吃 一点 水果。|wǒ xiǎng chī yì diǎn shuǐ guǒ.|I want to eat a little fruit.
你 要 喝 一点 茶 吗？|nǐ yào hē yì diǎn chá ma?|Do you want to drink a little tea?
他 为什么 没 来 上课？|tā wèi shén me méi lái shàng kè?|Why did he not come to class?
你 为什么 喜欢 冬天？|nǐ wèi shén me xǐ huan dōng tiān?|Why do you like winter?
夏天 常 下雨。|xià tiān cháng xià yǔ.|It often rains in summer.
昨天 晚上 下雪 了。|zuó tiān wǎn shang xià xuě le.|It snowed yesterday evening.
上课 了，请 坐。|shàng kè le, qǐng zuò.|Class has started, please sit down.
你们 几 点 下课？|nǐ men jǐ diǎn xià kè?|What time does your class finish?
下课 以后 我 去 图书馆。|xià kè yǐ hòu wǒ qù tú shū guǎn.|After class I go to the library.
现在 还 没 下课。|xiàn zài hái méi xià kè.|Class is not over yet.
老师，可以 下课 了 吗？|lǎo shī, kě yǐ xià kè le ma?|Teacher, may we finish class now?
一 个 星期 有 几 天？|yí gè xīng qī yǒu jǐ tiān?|How many days are there in a week?
这 个 星期 我 很 累。|zhè gè xīng qī wǒ hěn lèi.|I am tired this week.
我 两 个 星期 没 看 电影 了。|wǒ liǎng gè xīng qī méi kàn diàn yǐng le.|I have not watched a film for two weeks.
下 个 星期 我们 去 爬山。|xià gè xīng qī wǒ men qù pá shān.|We are going hiking next week.
夏天 我 喜欢 吃 水果。|xià tiān wǒ xǐ huan chī shuǐ guǒ.|I like eating fruit in summer.
你 喜欢 夏天 还是 冬天？|nǐ xǐ huan xià tiān hái shi dōng tiān?|Do you like summer or winter?
夏天 天气 太 热。|xià tiān tiān qì tài rè.|The weather is too hot in summer.
元旦 我们 去 滑雪。|yuán dàn wǒ men qù huá xuě.|We are going skiing on New Year's Day.
元旦 你 放假 吗？|yuán dàn nǐ fàng jià ma?|Do you have a day off on New Year's Day?
元旦 晚上 有 烟花。|yuán dàn wǎn shang yǒu yān huā.|There are fireworks on the evening of New Year's Day.
祝 您 元旦 快乐！|zhù nín yuán dàn kuài lè!|I wish you a happy New Year's Day!
元旦 我 在 家 休息。|yuán dàn wǒ zài jiā xiū xi.|I am resting at home on New Year's Day.
春节 的 烟花 真 漂亮！|chūn jié de yān huā zhēn piào liang!|The Spring Festival fireworks are so beautiful!
春节 你 回 家 吗？|chūn jié nǐ huí jiā ma?|Are you going home for the Spring Festival?
祝 您 春节 快乐！|zhù nín chūn jié kuài lè!|I wish you a happy Spring Festival!
这 是 谁 送 的 礼物？|zhè shì shéi sòng de lǐ wù?|Who gave this present?
你 想 收到 什么 礼物？|nǐ xiǎng shōu dào shén me lǐ wù?|What present do you want to receive?
我 有 三 个 愿望。|wǒ yǒu sān gè yuàn wàng.|I have three wishes.
她 的 愿望 是 做 明星。|tā de yuàn wàng shì zuò míng xīng.|Her wish is to be a star.
说 一下 你 的 新年 愿望。|shuō yí xià nǐ de xīn nián yuàn wàng.|Tell us your New Year wish.
我 的 生日 愿望 是 有 一 只 狗。|wǒ de shēng rì yuàn wàng shì yǒu yì zhī gǒu.|My birthday wish is to have a dog.
你 有 愿望 吗？|nǐ yǒu yuàn wàng ma?|Do you have a wish?
我 最 喜欢 看 烟花。|wǒ zuì xǐ huan kàn yān huā.|I like watching fireworks most.
你 看，外面 有 烟花！|nǐ kàn, wài miàn yǒu yān huā!|Look, there are fireworks outside!
倒计时 开始 了！|dào jì shí kāi shǐ le!|The countdown has started!
倒计时 的 时候 我们 一起 许愿。|dào jì shí de shí hou wǒ men yì qǐ xǔ yuàn.|We make a wish together during the countdown.
我 喜欢 新年 倒计时。|wǒ xǐ huan xīn nián dào jì shí.|I like the New Year countdown.
你 听，他们 在 倒计时！|nǐ tīng, tā men zài dào jì shí!|Listen, they are counting down!
跨年 的 时候 有 倒计时。|kuà nián de shí hou yǒu dào jì shí.|There is a countdown when seeing in the New Year.
我们 一起 做 饺子 吧。|wǒ men yì qǐ zuò jiǎo zi ba.|Let's make dumplings together.
你 吃 了 几 个 饺子？|nǐ chī le jǐ gè jiǎo zi?|How many dumplings did you eat?
我 最 喜欢 吃 饺子。|wǒ zuì xǐ huan chī jiǎo zi.|I like eating dumplings most.
新年 派对 几 点 开始？|xīn nián pài duì jǐ diǎn kāi shǐ?|What time does the New Year party start?
谁 来 你 的 派对？|shéi lái nǐ de pài duì?|Who is coming to your party?
我 不 喜欢 派对。|wǒ bù xǐ huan pài duì.|I do not like parties.
派对 上 的 蛋糕 很 甜。|pài duì shàng de dàn gāo hěn tián.|The cake at the party is sweet.
周末 我们 有 一 个 派对。|zhōu mò wǒ men yǒu yí gè pài duì.|We are having a party at the weekend.
聚会 在 哪儿？|jù huì zài nǎ ér?|Where is the get-together?
我 不 能 去 聚会。|wǒ bù néng qù jù huì.|I cannot go to the get-together.
今天 的 聚会 很 有意思。|jīn tiān de jù huì hěn yǒu yì si.|Today's get-together is interesting.
你 带 什么 去 聚会？|nǐ dài shén me qù jù huì?|What are you bringing to the get-together?
春节 我们 家 有 聚会。|chūn jié wǒ men jiā yǒu jù huì.|My family has a gathering at the Spring Festival.
你 的 生日 怎么 过？|nǐ de shēng rì zěn me guò?|How do you celebrate your birthday?
我们 一起 过 春节 吧。|wǒ men yì qǐ guò chūn jié ba.|Let's celebrate the Spring Festival together.
爷爷 不 喜欢 过 生日。|yé ye bù xǐ huan guò shēng rì.|Grandpa does not like celebrating his birthday.
周末 过 得 怎么样？|zhōu mò guò de zěn me yàng?|How did you spend the weekend?
我们 新年 过 得 很 开心。|wǒ men xīn nián guò de hěn kāi xīn.|We had a happy New Year.
他 送 她 一 条 围巾。|tā sòng tā yì tiáo wéi jīn.|He gives her a scarf.
哥哥 送 我 一 个 书包。|gē ge sòng wǒ yí gè shū bāo.|My older brother gives me a schoolbag.
我 收到 了 两 张 电影 票。|wǒ shōu dào le liǎng zhāng diàn yǐng piào.|I received two film tickets.
奶奶 收到 了 我 的 礼物。|nǎi nai shōu dào le wǒ de lǐ wù.|Grandma has received my present.
你 收到 我 的 礼物 了 吗？|nǐ shōu dào wǒ de lǐ wù le ma?|Have you received my present?
祝 爷爷 生日 快乐！|zhù yé ye shēng rì kuài lè!|Happy birthday to Grandpa!
祝 您 周末 快乐！|zhù nín zhōu mò kuài lè!|I wish you a happy weekend!
明天 学校 放假。|míng tiān xué xiào fàng jià.|The school has a day off tomorrow.
放假 的 时候 你 做 什么？|fàng jià de shí hou nǐ zuò shén me?|What do you do on holiday?
我们 放假 三 天。|wǒ men fàng jià sān tiān.|We have three days off.
放假 了，大家 都 很 开心。|fàng jià le, dà jiā dōu hěn kāi xīn.|The holiday has started, and everyone is happy.
你 许愿 了 吗？|nǐ xǔ yuàn le ma?|Did you make a wish?
别 忘 了 许愿！|bié wàng le xǔ yuàn!|Do not forget to make a wish!
妹妹 看 着 蛋糕 许愿。|mèi mei kàn zhe dàn gāo xǔ yuàn.|My younger sister looks at the cake and makes a wish.
新年 的 时候 大家 都 许愿。|xīn nián de shí hou dà jiā dōu xǔ yuàn.|Everyone makes a wish at New Year.
我 和 朋友 一起 跨年。|wǒ hé péng you yì qǐ kuà nián.|I see in the New Year with friends.
跨年 那 天 你 做 什么？|kuà nián nà tiān nǐ zuò shén me?|What are you doing on New Year's Eve?
他们 在 河边 跨年。|tā men zài hé biān kuà nián.|They are seeing in the New Year by the river.
我 想 在 北京 跨年。|wǒ xiǎng zài běi jīng kuà nián.|I want to see in the New Year in Beijing.
我们 堆 一 个 大 雪人 吧。|wǒ men duī yí gè dà xuě rén ba.|Let's build a big snowman.
妹妹 想 堆 雪人。|mèi mei xiǎng duī xuě rén.|My younger sister wants to build a snowman.
他们 堆 的 雪人 很 可爱。|tā men duī de xuě rén hěn kě ài.|The snowman they built is cute.
谁 堆 了 这 个 雪人？|shéi duī le zhè gè xuě rén?|Who built this snowman?
下雪 了，可以 堆 雪人 了！|xià xuě le, kě yǐ duī xuě rén le!|It has snowed, now we can build a snowman!
我 不 会 滑雪。|wǒ bú huì huá xuě.|I cannot ski.
他 滑雪 滑 得 很 好。|tā huá xuě huá de hěn hǎo.|He skis well.
我 想 学 滑雪。|wǒ xiǎng xué huá xuě.|I want to learn to ski.
你 会 滑冰 吗？|nǐ huì huá bīng ma?|Can you ice-skate?
周末 我们 去 滑冰 吧。|zhōu mò wǒ men qù huá bīng ba.|Let's go ice-skating at the weekend.
妹妹 在 学 滑冰。|mèi mei zài xué huá bīng.|My younger sister is learning to ice-skate.
滑冰 很 好玩。|huá bīng hěn hǎo wán.|Ice-skating is fun.
冬天 我 喜欢 滑冰。|dōng tiān wǒ xǐ huan huá bīng.|I like ice-skating in winter.
你 喜欢 打雪仗 吗？|nǐ xǐ huan dǎ xuě zhàng ma?|Do you like snowball fights?
打雪仗 很 好玩。|dǎ xuě zhàng hěn hǎo wán.|Snowball fights are fun.
爸爸 和 我们 一起 打雪仗。|bà ba hé wǒ men yì qǐ dǎ xuě zhàng.|Dad is having a snowball fight with us.
别 在 这儿 打雪仗！|bié zài zhè ér dǎ xuě zhàng!|Do not have a snowball fight here!
冬天 我们 常 打雪仗。|dōng tiān wǒ men cháng dǎ xuě zhàng.|We often have snowball fights in winter.
你 喜欢 吃 火锅 吗？|nǐ xǐ huan chī huǒ guō ma?|Do you like eating hot pot?
火锅 太 热 了，等 一下。|huǒ guō tài rè le, děng yí xià.|The hot pot is too hot, wait a moment.
这儿 的 火锅 很 好吃。|zhè ér de huǒ guō hěn hǎo chī.|The hot pot here is delicious.
今天 晚上 我们 吃 火锅。|jīn tiān wǎn shang wǒ men chī huǒ guō.|We are eating hot pot this evening.
冬天 我 最 爱 吃 火锅。|dōng tiān wǒ zuì ài chī huǒ guō.|In winter I love eating hot pot most.
你 为什么 不 戴 手套？|nǐ wèi shén me bú dài shǒu tào?|Why are you not wearing gloves?
妹妹 戴 着 蓝 手套。|mèi mei dài zhe lán shǒu tào.|My younger sister is wearing blue gloves.
她 喜欢 戴 围巾。|tā xǐ huan dài wéi jīn.|She likes wearing scarves.
外面 冷，戴 围巾 吧。|wài miàn lěng, dài wéi jīn ba.|It is cold outside, put on a scarf.
妈妈 给 弟弟 戴 手套。|mā ma gěi dì di dài shǒu tào.|Mom puts gloves on my younger brother.
这 是 谁 的 围巾？|zhè shì shéi de wéi jīn?|Whose scarf is this?
你 的 围巾 真 漂亮！|nǐ de wéi jīn zhēn piào liang!|Your scarf is so beautiful!
这 双 手套 很 暖和。|zhè shuāng shǒu tào hěn nuǎn huo.|This pair of gloves is warm.
我 忘 了 带 手套。|wǒ wàng le dài shǒu tào.|I forgot to bring my gloves.
宿舍 里 很 暖和。|sù shè lǐ hěn nuǎn huo.|It is warm in the dormitory.
你 暖和 吗？|nǐ nuǎn huo ma?|Are you warm?
今天 很 暖和，我们 去 公园 吧。|jīn tiān hěn nuǎn huo, wǒ men qù gōng yuán ba.|It is warm today, let's go to the park.
这 件 衣服 很 暖和。|zhè jiàn yī fu hěn nuǎn huo.|This piece of clothing is warm.
妹妹 喜欢 看 天空。|mèi mei xǐ huan kàn tiān kōng.|My younger sister likes looking at the sky.
今天 的 天空 没有 白云。|jīn tiān de tiān kōng méi yǒu bái yún.|There are no white clouds in the sky today.
天空 真 蓝！|tiān kōng zhēn lán!|The sky is so blue!
晚上 的 天空 很 漂亮。|wǎn shang de tiān kōng hěn piào liang.|The evening sky is beautiful.
天空 中 有 很 多 烟花。|tiān kōng zhōng yǒu hěn duō yān huā.|There are many fireworks in the sky.
你 今天 很 漂亮。|nǐ jīn tiān hěn piào liang.|You are beautiful today.
你 最 喜欢 什么 水果？|nǐ zuì xǐ huan shén me shuǐ guǒ?|What fruit do you like most?
你 一般 几 点 吃+饭？|nǐ yì bān jǐ diǎn chī fàn?|What time do you usually eat?
我 一般 不 喝 咖啡。|wǒ yì bān bù hē kā fēi.|I do not usually drink coffee.
爸爸 一般 开+车 去 上班。|bà ba yì bān kāi chē qù shàng bān.|Dad usually drives to work.
周末 他们 一般 去 打+球。|zhōu mò tā men yì bān qù dǎ qiú.|They usually go to play ball at the weekend.
我 早上 一般 喝 茶。|wǒ zǎo shang yì bān hē chá.|I usually drink tea in the morning.
以前 我 不 喜欢 冬天。|yǐ qián wǒ bù xǐ huan dōng tiān.|I did not like winter before.
上课 以前 我 喝 咖啡。|shàng kè yǐ qián wǒ hē kā fēi.|I drink coffee before class.
三 年 以前 我 在 中国。|sān nián yǐ qián wǒ zài zhōng guó.|Three years ago I was in China.
这 个 怎么 吃？|zhè gè zěn me chī?|How do you eat this?
你 怎么 来 的？|nǐ zěn me lái de?|How did you get here?
饺子 怎么 做？|jiǎo zi zěn me zuò?|How do you make dumplings?
你们 开学 了 吗？|nǐ men kāi xué le ma?|Has your school term started?
开学 的 时候 我 买 了 书包。|kāi xué de shí hou wǒ mǎi le shū bāo.|I bought a schoolbag when the term started.
我们 下 个 星期 开学。|wǒ men xià gè xīng qī kāi xué.|Our term starts next week.
开学 以后 我 很 忙。|kāi xué yǐ hòu wǒ hěn máng.|I am busy after the term starts.
我 不 想 开学！|wǒ bù xiǎng kāi xué!|I do not want the term to start!
你 在 准备 什么？|nǐ zài zhǔn bèi shén me?|What are you preparing?
我们 准备 去 北京。|wǒ men zhǔn bèi qù běi jīng.|We are getting ready to go to Beijing.
大家 都 准备 好 了。|dà jiā dōu zhǔn bèi hǎo le.|Everyone is ready.
爸爸 在 厨房 准备 饺子。|bà ba zài chú fáng zhǔn bèi jiǎo zi.|Dad is preparing dumplings in the kitchen.
我 没 准备 礼物。|wǒ méi zhǔn bèi lǐ wù.|I did not prepare a present.
吃+饭 以后 我们 去 散步。|chī fàn yǐ hòu wǒ men qù sàn bù.|We go for a walk after eating.
你 想 去 散步 吗？|nǐ xiǎng qù sàn bù ma?|Do you want to go for a walk?
她 和 狗 在 公园 散步。|tā hé gǒu zài gōng yuán sàn bù.|She is walking in the park with her dog.
下雨 了，不 能 散步。|xià yǔ le, bù néng sàn bù.|It is raining, we cannot go for a walk.
爷爷 和 奶奶 一起 散步。|yé ye hé nǎi nai yì qǐ sàn bù.|Grandpa and Grandma take a walk together.
我 没 带 伞。|wǒ méi dài sǎn.|I did not bring an umbrella.
你 的 伞 很 漂亮。|nǐ de sǎn hěn piào liang.|Your umbrella is beautiful.
我 有 两 把 伞。|wǒ yǒu liǎng bǎ sǎn.|I have two umbrellas.
伞 在 门 外面。|sǎn zài mén wài miàn.|The umbrella is outside the door.
请 给 我 一 把 伞。|qǐng gěi wǒ yì bǎ sǎn.|Please give me an umbrella.
你 会 打+球 吗？|nǐ huì dǎ qiú ma?|Can you play ball?
我们 几 点 去 打+球？|wǒ men jǐ diǎn qù dǎ qiú?|What time are we going to play ball?
他 打+球 打 得 很 好。|tā dǎ qiú dǎ de hěn hǎo.|He plays ball well.
下雨 了，不 能 打+球。|xià yǔ le, bù néng dǎ qiú.|It is raining, we cannot play ball.
狗 喜欢 玩 球。|gǒu xǐ huan wán qiú.|The dog likes playing with the ball.
这 个 球 太 小 了。|zhè gè qiú tài xiǎo le.|This ball is too small.
抱歉，我 不 能 去。|bào qiàn, wǒ bù néng qù.|Sorry, I cannot go.
很 抱歉，老师 不 在。|hěn bào qiàn, lǎo shī bú zài.|I am very sorry, the teacher is not here.
抱歉，我 不 知道。|bào qiàn, wǒ bù zhī dào.|Sorry, I do not know.
抱歉，请 等 一下。|bào qiàn, qǐng děng yí xià.|Sorry, please wait a moment.
抱歉，我 没 带 名片。|bào qiàn, wǒ méi dài míng piàn.|Sorry, I did not bring a business card.
他 恐怕 不 会 来 了。|tā kǒng pà bú huì lái le.|I am afraid he will not come.
恐怕 我 没有 时间。|kǒng pà wǒ méi yǒu shí jiān.|I am afraid I do not have time.
外面 恐怕 很 冷。|wài miàn kǒng pà hěn lěng.|I am afraid it is cold outside.
恐怕 他 生病 了。|kǒng pà tā shēng bìng le.|I am afraid he has fallen ill.
商店 恐怕 关 门 了。|shāng diàn kǒng pà guān mén le.|I am afraid the shop has closed.
今天 不 行，明天 行 吗？|jīn tiān bù xíng, míng tiān xíng ma?|Today will not do, is tomorrow all right?
行，没 问题！|xíng, méi wèn tí!|OK, no problem!
我 坐 这儿，行 吗？|wǒ zuò zhè ér, xíng ma?|Is it all right if I sit here?
你 自己 去，行 吗？|nǐ zì jǐ qù, xíng ma?|Is it all right if you go by yourself?
行，明天 见！|xíng, míng tiān jiàn!|OK, see you tomorrow!
我 读 了 三 遍。|wǒ dú le sān biàn.|I read it aloud three times.
你 再 听 一 遍。|nǐ zài tīng yí biàn.|Listen to it once more.
这 个 电影 我 看 了 五 遍。|zhè gè diàn yǐng wǒ kàn le wǔ biàn.|I have watched this film five times.
请 再 写 一 遍。|qǐng zài xiě yí biàn.|Please write it once more.
我们 在 等 火车。|wǒ men zài děng huǒ chē.|We are waiting for the train.
陈 教授 在 哪儿？|chén jiào shòu zài nǎ ér?|Where is Professor Chen?
我 爷爷 是 教授。|wǒ yé ye shì jiào shòu.|My grandfather is a professor.
教授 请 我们 喝 茶。|jiào shòu qǐng wǒ men hē chá.|The professor invites us to have tea.
你 教 我 做 饺子 吧。|nǐ jiāo wǒ zuò jiǎo zi ba.|Teach me to make dumplings.
王 老师 教 英语。|wáng lǎo shī jiāo yīng yǔ.|Teacher Wang teaches English.
妈妈 教 我 做+饭。|mā ma jiāo wǒ zuò fàn.|Mom is teaching me to cook.
我 教 弟弟 骑 自行车。|wǒ jiāo dì di qí zì xíng chē.|I am teaching my younger brother to ride a bicycle.
谁 教 你们 汉语？|shéi jiāo nǐ men hàn yǔ?|Who teaches you Chinese?
这 张 名片 是 谁 的？|zhè zhāng míng piàn shì shéi de?|Whose business card is this?
你 的 名片 很 漂亮。|nǐ de míng piàn hěn piào liang.|Your business card is beautiful.
请 给 我 一 张 名片。|qǐng gěi wǒ yì zhāng míng piàn.|Please give me a business card.
我 没有 名片。|wǒ méi yǒu míng piàn.|I do not have a business card.
他 问 了 三 个 问题。|tā wèn le sān gè wèn tí.|He asked three questions.
你 有 什么 问题？|nǐ yǒu shén me wèn tí?|What questions do you have?
谁 有 问题？|shéi yǒu wèn tí?|Who has a question?
这 个 问题 怎么 回答？|zhè gè wèn tí zěn me huí dá?|How do you answer this question?
请 你 回答。|qǐng nǐ huí dá.|Please answer.
我 不 想 回答。|wǒ bù xiǎng huí dá.|I do not want to answer.
他 没 回答 老师 的 问题。|tā méi huí dá lǎo shī de wèn tí.|He did not answer the teacher's question.
这 个 问题 我 可以 回答。|zhè gè wèn tí wǒ kě yǐ huí dá.|I can answer this question.
请 跟 我 读。|qǐng gēn wǒ dú.|Please read aloud after me.
他 读 得 很 好。|tā dú de hěn hǎo.|He reads aloud well.
老师 读，我们 听。|lǎo shī dú, wǒ men tīng.|The teacher reads aloud, we listen.
你 会 读 这 个 字 吗？|nǐ huì dú zhè gè zì ma?|Can you read this character aloud?
你 的 书包 很 大。|nǐ de shū bāo hěn dà.|Your schoolbag is big.
猫 在 桌子 上。|māo zài zhuō zi shang.|The cat is on the table.
我 的 桌子 很 大。|wǒ de zhuō zi hěn dà.|My desk is big.
你 哥哥 真 高！|nǐ gē ge zhēn gāo!|Your older brother is so tall!
他 比 我 高。|tā bǐ wǒ gāo.|He is taller than me.
爸爸 很 高，妈妈 不 高。|bà ba hěn gāo, mā ma bù gāo.|Dad is tall, Mom is not.
这 张 桌子 太 高 了。|zhè zhāng zhuō zi tài gāo le.|This table is too high.
我 比 哥哥 矮。|wǒ bǐ gē ge ǎi.|I am shorter than my older brother.
妹妹 很 矮。|mèi mei hěn ǎi.|My younger sister is short.
这 个 雪人 太 矮 了。|zhè gè xuě rén tài ǎi le.|This snowman is too short.
他 不 矮。|tā bù ǎi.|He is not short.
奶奶 很 矮，爷爷 很 高。|nǎi nai hěn ǎi, yé ye hěn gāo.|Grandma is short, Grandpa is tall.
你 的 狗 真 可爱！|nǐ de gǒu zhēn kě ài!|Your dog is so cute!
它 很 可爱。|tā hěn kě ài.|It is cute.
那 只 小 猫 很 可爱。|nà zhī xiǎo māo hěn kě ài.|That kitten is cute.
她 画 的 猫 很 可爱。|tā huà de māo hěn kě ài.|The cat she drew is cute.
他 有名 吗？|tā yǒu míng ma?|Is he famous?
这 个 明星 很 有名。|zhè gè míng xīng hěn yǒu míng.|This star is famous.
那 位 音乐家 不 太 有名。|nà wèi yīn yuè jiā bú tài yǒu míng.|That musician is not very famous.
这 是 一 本 有名 的 书。|zhè shì yì běn yǒu míng de shū.|This is a famous book.
我 自己 去。|wǒ zì jǐ qù.|I will go by myself.
这 是 你 自己 写 的 吗？|zhè shì nǐ zì jǐ xiě de ma?|Did you write this yourself?
蛋糕 是 她 自己 做 的。|dàn gāo shì tā zì jǐ zuò de.|She made the cake herself.
弟弟 会 自己 戴 手套 了。|dì di huì zì jǐ dài shǒu tào le.|My younger brother can put on his gloves by himself now.
我 喜欢 自己 学习。|wǒ xǐ huan zì jǐ xué xí.|I like studying by myself.
啊，下雪 了！|à, xià xuě le!|Oh, it is snowing!
啊，是 你！|à, shì nǐ!|Ah, it is you!
啊，八 点 了！|à, bā diǎn le!|Oh, it is eight o'clock already!
啊，我 的 书包 呢？|à, wǒ de shū bāo ne?|Oh, where is my schoolbag?
啊，我 忘 了 她 的 生日！|à, wǒ wàng le tā de shēng rì!|Oh, I forgot her birthday!
今天 谁 做+饭？|jīn tiān shéi zuò fàn?|Who is cooking today?
今天 我 不 想 做+饭。|jīn tiān wǒ bù xiǎng zuò fàn.|I do not want to cook today.
妈妈 做+饭，我 写 作业。|mā ma zuò fàn, wǒ xiě zuò yè.|Mom cooks and I write my homework.
你 要 几 个 鸡蛋？|nǐ yào jǐ gè jī dàn?|How many eggs do you want?
我 不 吃 鸡蛋。|wǒ bù chī jī dàn.|I do not eat eggs.
厨房 里 有 十 个 鸡蛋。|chú fáng lǐ yǒu shí gè jī dàn.|There are ten eggs in the kitchen.
弟弟 早上 吃 两 个 鸡蛋。|dì di zǎo shang chī liǎng gè jī dàn.|My younger brother eats two eggs in the morning.
我 去 买 面包。|wǒ qù mǎi miàn bāo.|I am going to buy bread.
面包 在 桌子 上。|miàn bāo zài zhuō zi shang.|The bread is on the table.
你 吃 面包 还是 鸡蛋？|nǐ chī miàn bāo hái shi jī dàn?|Do you eat bread or eggs?
我 会 做 面包。|wǒ huì zuò miàn bāo.|I can make bread.
这 是 谁 的 电话？|zhè shì shéi de diàn huà?|Whose telephone is this?
请 给 我 打 电话。|qǐng gěi wǒ dǎ diàn huà.|Please phone me.
我 忘 了 带 电话。|wǒ wàng le dài diàn huà.|I forgot to bring my phone.
你 有 他 的 电话 吗？|nǐ yǒu tā de diàn huà ma?|Do you have his phone number?
火车 上 人 很 多。|huǒ chē shang rén hěn duō.|There are many people on the train.
你 坐 火车 来 吗？|nǐ zuò huǒ chē lái ma?|Are you coming by train?
火车 晚上 八 点 开。|huǒ chē wǎn shang bā diǎn kāi.|The train leaves at eight in the evening.
火车 来 了！|huǒ chē lái le!|The train is coming!
我 不 会 骑 马。|wǒ bú huì qí mǎ.|I cannot ride a horse.
爸爸 骑 自行车 去 上班。|bà ba qí zì xíng chē qù shàng bān.|Dad goes to work by bicycle.
妹妹 在 学 骑 自行车。|mèi mei zài xué qí zì xíng chē.|My younger sister is learning to ride a bicycle.
我们 骑 自行车 去 公园 吧。|wǒ men qí zì xíng chē qù gōng yuán ba.|Let's go to the park by bicycle.
我 的 自行车 坏 了。|wǒ de zì xíng chē huài le.|My bicycle is broken.
我 会 说 中文。|wǒ huì shuō zhōng wén.|I can speak Chinese.
你 的 中文 很 好。|nǐ de zhōng wén hěn hǎo.|Your Chinese is good.
我们 一起 学 中文 吧。|wǒ men yì qǐ xué zhōng wén ba.|Let's study Chinese together.
你 的 中文 名字 是 什么？|nǐ de zhōng wén míng zi shì shén me?|What is your Chinese name?
她 是 我 的 中文 老师。|tā shì wǒ de zhōng wén lǎo shī.|She is my Chinese teacher.
这 本 书 是 中文 的。|zhè běn shū shì zhōng wén de.|This book is in Chinese.
我 是 中文 系 的 学生。|wǒ shì zhōng wén xì de xué sheng.|I am a student of the Chinese department.
中文 很 难，也 很 有趣。|zhōng wén hěn nán, yě hěn yǒu qù.|Chinese is difficult and also interesting.
你 学习 什么 专业？|nǐ xué xí shén me zhuān yè?|What is your major?
我 的 专业 是 历史。|wǒ de zhuān yè shì lì shǐ.|My major is history.
她 的 专业 是 美术。|tā de zhuān yè shì měi shù.|Her major is fine arts.
哥哥 的 专业 是 经济。|gē ge de zhuān yè shì jīng jì.|My older brother's major is economics.
你 为什么 学 这 个 专业？|nǐ wèi shén me xué zhè gè zhuān yè?|Why are you studying this major?
我 很 喜欢 我 的 专业。|wǒ hěn xǐ huan wǒ de zhuān yè.|I like my major very much.
这 个 专业 难 吗？|zhè gè zhuān yè nán ma?|Is this major difficult?
我们 的 专业 都 是 数学。|wǒ men de zhuān yè dōu shì shù xué.|Our major is mathematics for all of us.
你 在 哪 个 系？|nǐ zài nǎ gè xì?|Which department are you in?
我们 系 有 十 个 老师。|wǒ men xì yǒu shí gè lǎo shī.|Our department has ten teachers.
历史 系 在 三 层。|lì shǐ xì zài sān céng.|The history department is on the third floor.
他 是 数学 系 的 教授。|tā shì shù xué xì de jiào shòu.|He is a professor in the mathematics department.
她 在 物理 系 学习。|tā zài wù lǐ xì xué xí.|She studies in the physics department.
经济 系 的 学生 很 多。|jīng jì xì de xué sheng hěn duō.|The economics department has many students.
你们 系 有 留学生 吗？|nǐ men xì yǒu liú xué shēng ma?|Are there international students in your department?
我 妹妹 喜欢 美术。|wǒ mèi mei xǐ huan měi shù.|My younger sister likes art.
今天 下午 有 美术 课。|jīn tiān xià wǔ yǒu měi shù kè.|There is an art class this afternoon.
美术 老师 教 我们 画 花。|měi shù lǎo shī jiāo wǒ men huà huā.|The art teacher teaches us to draw flowers.
她 在 美术 学院 学习。|tā zài měi shù xué yuàn xué xí.|She studies at an art institute.
姐姐 是 学 美术 的。|jiě jie shì xué měi shù de.|My older sister studies fine arts.
我 选修 了 美术。|wǒ xuǎn xiū le měi shù.|I took fine arts as an elective.
你 喜欢 美术 还是 音乐？|nǐ xǐ huan měi shù hái shi yīn yuè?|Do you like art or music?
我 喜欢 中国 文学。|wǒ xǐ huan zhōng guó wén xué.|I like Chinese literature.
他 在 大学 学习 文学。|tā zài dà xué xué xí wén xué.|He studies literature at university.
文学 课 很 有趣。|wén xué kè hěn yǒu qù.|The literature class is interesting.
她 是 文学 系 的 学生。|tā shì wén xué xì de xué sheng.|She is a student of the literature department.
你 喜欢 读 文学 书 吗？|nǐ xǐ huan dú wén xué shū ma?|Do you like reading literature?
爸爸 教 俄罗斯 文学。|bà ba jiāo é luó sī wén xué.|Dad teaches Russian literature.
我 选修 了 法国 文学。|wǒ xuǎn xiū le fǎ guó wén xué.|I took French literature as an elective.
这 位 教授 的 专业 是 文学。|zhè wèi jiào shòu de zhuān yè shì wén xué.|This professor's field is literature.
我 喜欢 中国 文化。|wǒ xǐ huan zhōng guó wén huà.|I like Chinese culture.
你 想 学习 中国 文化 吗？|nǐ xiǎng xué xí zhōng guó wén huà ma?|Do you want to study Chinese culture?
日本 文化 很 有趣。|rì běn wén huà hěn yǒu qù.|Japanese culture is interesting.
老师 给 我们 介绍 中国 文化。|lǎo shī gěi wǒ men jiè shào zhōng guó wén huà.|The teacher tells us about Chinese culture.
中国 的 茶 文化 很 有意思。|zhōng guó de chá wén huà hěn yǒu yì si.|Chinese tea culture is interesting.
我 选修 中国 文化。|wǒ xuǎn xiū zhōng guó wén huà.|I am taking Chinese culture as an elective.
这 本 书 介绍 法国 文化。|zhè běn shū jiè shào fǎ guó wén huà.|This book is about French culture.
我 不 太 懂 日本 文化。|wǒ bú tài dǒng rì běn wén huà.|I do not understand Japanese culture very well.
我 喜欢 看 历史 书。|wǒ xǐ huan kàn lì shǐ shū.|I like reading history books.
这 座 城市 的 历史 很 长。|zhè zuò chéng shì de lì shǐ hěn cháng.|This city has a long history.
历史 老师 很 有意思。|lì shǐ lǎo shī hěn yǒu yì si.|The history teacher is interesting.
爷爷 教过 历史。|yé ye jiāo guo lì shǐ.|Grandpa used to teach history.
明天 有 没有 历史 课？|míng tiān yǒu méi yǒu lì shǐ kè?|Is there a history class tomorrow?
我 想 学习 中国 历史。|wǒ xiǎng xué xí zhōng guó lì shǐ.|I want to study Chinese history.
他 的 专业 是 哲学。|tā de zhuān yè shì zhé xué.|His major is philosophy.
哲学 很 难 懂。|zhé xué hěn nán dǒng.|Philosophy is hard to understand.
爸爸 喜欢 看 哲学 书。|bà ba xǐ huan kàn zhé xué shū.|Dad likes reading philosophy books.
你 想 选修 哲学 吗？|nǐ xiǎng xuǎn xiū zhé xué ma?|Do you want to take philosophy as an elective?
哲学 课 上 我们 有 很 多 问题。|zhé xué kè shang wǒ men yǒu hěn duō wèn tí.|We have many questions in the philosophy class.
哲学 教授 很 有名。|zhé xué jiào shòu hěn yǒu míng.|The philosophy professor is famous.
我 觉得 哲学 很 有趣。|wǒ jué de zhé xué hěn yǒu qù.|I find philosophy interesting.
我 不 懂 哲学。|wǒ bù dǒng zhé xué.|I do not understand philosophy.
我 不 太 懂 经济。|wǒ bú tài dǒng jīng jì.|I do not know much about economics.
他 想 学习 经济。|tā xiǎng xué xí jīng jì.|He wants to study economics.
经济 课 在 上午。|jīng jì kè zài shàng wǔ.|The economics class is in the morning.
这 位 教授 教 经济。|zhè wèi jiào shòu jiāo jīng jì.|This professor teaches economics.
现在 德国 的 经济 怎么样？|xiàn zài dé guó de jīng jì zěn me yàng?|How is the German economy now?
我 在 看 一 本 经济 杂志。|wǒ zài kàn yì běn jīng jì zá zhì.|I am reading an economics magazine.
弟弟 的 数学 很 好。|dì di de shù xué hěn hǎo.|My younger brother is good at mathematics.
数学 作业 太 难 了。|shù xué zuò yè tài nán le.|The mathematics homework is too difficult.
数学 课 几 点 开始？|shù xué kè jǐ diǎn kāi shǐ?|What time does the mathematics class start?
我 不 喜欢 数学。|wǒ bù xǐ huan shù xué.|I do not like mathematics.
谁 教 你们 数学？|shéi jiāo nǐ men shù xué?|Who teaches you mathematics?
这 个 数学 问题 很 难。|zhè gè shù xué wèn tí hěn nán.|This mathematics problem is difficult.
我 觉得 物理 很 难。|wǒ jué de wù lǐ hěn nán.|I find physics difficult.
物理 老师 很 高。|wù lǐ lǎo shī hěn gāo.|The physics teacher is tall.
我 的 物理 不 好。|wǒ de wù lǐ bù hǎo.|I am not good at physics.
你 懂 物理 吗？|nǐ dǒng wù lǐ ma?|Do you understand physics?
今天 没有 物理 课。|jīn tiān méi yǒu wù lǐ kè.|There is no physics class today.
哥哥 在 写 物理 作业。|gē ge zài xiě wù lǐ zuò yè.|My older brother is doing his physics homework.
你 喜欢 物理 还是 化学？|nǐ xǐ huan wù lǐ hái shi huà xué?|Do you like physics or chemistry?
化学 老师 姓 陈。|huà xué lǎo shī xìng chén.|The chemistry teacher's surname is Chen.
今天 的 化学 课 很 有趣。|jīn tiān de huà xué kè hěn yǒu qù.|Today's chemistry class is interesting.
我 妈妈 教 化学。|wǒ mā ma jiāo huà xué.|My mom teaches chemistry.
你 写 化学 作业 了 吗？|nǐ xiě huà xué zuò yè le ma?|Have you done the chemistry homework?
她 想 学 化学。|tā xiǎng xué huà xué.|She wants to study chemistry.
这 是 我 的 化学 课本。|zhè shì wǒ de huà xué kè běn.|This is my chemistry textbook.
化学 难 不 难？|huà xué nán bu nán?|Is chemistry difficult?
我 的 专业 是 教育。|wǒ de zhuān yè shì jiào yù.|My major is education.
这 个 学校 的 教育 很 好。|zhè gè xué xiào de jiào yù hěn hǎo.|The education at this school is good.
她 在 教育 学院 工作。|tā zài jiào yù xué yuàn gōng zuò.|She works at an institute of education.
教育 很 重要。|jiào yù hěn zhòng yào.|Education is important.
妈妈 在 大学 学过 教育。|mā ma zài dà xué xué guo jiào yù.|Mom studied education at university.
他 在 看 一 本 教育 杂志。|tā zài kàn yì běn jiào yù zá zhì.|He is reading an education magazine.
你 觉得 德国 的 教育 怎么样？|nǐ jué de dé guó de jiào yù zěn me yàng?|What do you think of education in Germany?
我 想 做 教育 工作。|wǒ xiǎng zuò jiào yù gōng zuò.|I want to work in education.
你 选修 什么？|nǐ xuǎn xiū shén me?|Which elective are you taking?
他 选修 了 两 门 课。|tā xuǎn xiū le liǎng mén kè.|He took two elective classes.
我 想 选修 音乐。|wǒ xiǎng xuǎn xiū yīn yuè.|I want to take music as an elective.
我们 可以 选修 日语 吗？|wǒ men kě yǐ xuǎn xiū rì yǔ ma?|Can we take Japanese as an elective?
汉字 很 漂亮。|hàn zì hěn piào liang.|Chinese characters are beautiful.
这 个 汉字 怎么 读？|zhè gè hàn zì zěn me dú?|How do you read this Chinese character?
你 会 写 多少 汉字？|nǐ huì xiě duō shao hàn zì?|How many Chinese characters can you write?
我 每天 写 十 个 汉字。|wǒ měi tiān xiě shí gè hàn zì.|I write ten Chinese characters every day.
汉字 难 写 吗？|hàn zì nán xiě ma?|Are Chinese characters hard to write?
我 不 认识 这 个 汉字。|wǒ bú rèn shi zhè gè hàn zì.|I do not know this Chinese character.
这 个 汉字 是 什么 意思？|zhè gè hàn zì shì shén me yì si?|What does this Chinese character mean?
我 今天 有 很 多 课。|wǒ jīn tiān yǒu hěn duō kè.|I have many classes today.
我 想 买 新 衣服。|wǒ xiǎng mǎi xīn yī fu.|I want to buy new clothes.
这 是 我们 的 新 老师。|zhè shì wǒ men de xīn lǎo shī.|This is our new teacher.
她 的 自行车 是 新 的。|tā de zì xíng chē shì xīn de.|Her bicycle is new.
我们 今天 学 新 汉字。|wǒ men jīn tiān xué xīn hàn zì.|We are learning new Chinese characters today.
新 宿舍 很 好。|xīn sù shè hěn hǎo.|The new dormitory is good.
这 是 你 的 新 书包 吗？|zhè shì nǐ de xīn shū bāo ma?|Is this your new schoolbag?
我 有 一 个 新 朋友。|wǒ yǒu yí gè xīn péng you.|I have a new friend.
她 是 翻译。|tā shì fān yì.|She is a translator.
我 想 做 翻译。|wǒ xiǎng zuò fān yì.|I want to be a translator.
请 你 翻译 一下。|qǐng nǐ fān yì yí xià.|Please translate this.
这 个 汉字 怎么 翻译？|zhè gè hàn zì zěn me fān yì?|How do you translate this Chinese character?
他 在 翻译 一 本 书。|tā zài fān yì yì běn shū.|He is translating a book.
翻译 的 工作 很 累。|fān yì de gōng zuò hěn lèi.|A translator's work is tiring.
我 姐姐 是 英语 翻译。|wǒ jiě jie shì yīng yǔ fān yì.|My older sister is an English translator.
你 能 给 我 翻译 吗？|nǐ néng gěi wǒ fān yì ma?|Can you translate for me?
我 听 懂 了。|wǒ tīng dǒng le.|I understood what I heard.
你 懂 了 吗？|nǐ dǒng le ma?|Do you understand now?
老师 说 的 我 都 懂。|lǎo shī shuō de wǒ dōu dǒng.|I understand everything the teacher says.
这 本 书 我 看 不 懂。|zhè běn shū wǒ kàn bu dǒng.|I cannot understand this book.
这 个 电影 真 有趣！|zhè gè diàn yǐng zhēn yǒu qù!|This film is really interesting!
他 说 的 很 有趣。|tā shuō de hěn yǒu qù.|What he says is interesting.
这 本 杂志 不 太 有趣。|zhè běn zá zhì bú tài yǒu qù.|This magazine is not very interesting.
我 没 来，因为 我 生病 了。|wǒ méi lái, yīn wèi wǒ shēng bìng le.|I did not come because I fell ill.
我 很 高兴，因为 明天 放假。|wǒ hěn gāo xìng, yīn wèi míng tiān fàng jià.|I am happy because tomorrow is a day off.
她 学 中文，因为 她 喜欢 中国。|tā xué zhōng wén, yīn wèi tā xǐ huan zhōng guó.|She studies Chinese because she likes China.
我 喜欢 冬天，因为 可以 滑雪。|wǒ xǐ huan dōng tiān, yīn wèi kě yǐ huá xuě.|I like winter because I can ski.
他 不 去，因为 他 很 忙。|tā bú qù, yīn wèi tā hěn máng.|He is not going because he is busy.
因为 下雨，我们 没 去 公园。|yīn wèi xià yǔ, wǒ men méi qù gōng yuán.|We did not go to the park because it was raining.
大家 都 喜欢 她，因为 她 很 可爱。|dà jiā dōu xǐ huan tā, yīn wèi tā hěn kě ài.|Everyone likes her because she is lovely.
我 不 买，因为 我 没 带 钱。|wǒ bù mǎi, yīn wèi wǒ méi dài qián.|I am not buying it because I did not bring any money.
他 家 有 几 口 人？|tā jiā yǒu jǐ kǒu rén?|How many people are there in his family?
我 家 有 五 口 人。|wǒ jiā yǒu wǔ kǒu rén.|There are five people in my family.
你 家 在 哪儿？|nǐ jiā zài nǎ ér?|Where is your home?
他 不 在 家。|tā bú zài jiā.|He is not at home.
我 想 回 家。|wǒ xiǎng huí jiā.|I want to go home.
他们 家 有 三 口 人。|tā men jiā yǒu sān kǒu rén.|There are three people in their family.
你们 家 一共 有 几 口 人？|nǐ men jiā yí gòng yǒu jǐ kǒu rén?|How many people are there in your family altogether?
我们 家 一共 有 六 口 人。|wǒ men jiā yí gòng yǒu liù kǒu rén.|There are six people in our family altogether.
奶奶 家 有 两 口 人。|nǎi nai jiā yǒu liǎng kǒu rén.|There are two people in Grandma's home.
这儿 住 着 四 口 人。|zhè ér zhù zhe sì kǒu rén.|A family of four lives here.
老师 家 有 几 口 人？|lǎo shī jiā yǒu jǐ kǒu rén?|How many people are there in the teacher's family?
我 有 一 个 姐姐。|wǒ yǒu yí gè jiě jie.|I have an older sister.
你 姐姐 真 漂亮！|nǐ jiě jie zhēn piào liang!|Your older sister is so beautiful!
我 没有 姐姐。|wǒ méi yǒu jiě jie.|I do not have an older sister.
这 是 我 姐姐 的 照片。|zhè shì wǒ jiě jie de zhào piàn.|This is a photo of my older sister.
姐姐 在 厨房 做+饭。|jiě jie zài chú fáng zuò fàn.|My older sister is cooking in the kitchen.
姐姐 比 我 大 三 岁。|jiě jie bǐ wǒ dà sān suì.|My older sister is three years older than me.
这 是 我们 家 的 照片。|zhè shì wǒ men jiā de zhào piàn.|This is a photo of our family.
你 有 没有 照片？|nǐ yǒu méi yǒu zhào piàn?|Do you have a photo?
这 张 照片 真 好看！|zhè zhāng zhào piàn zhēn hǎo kàn!|This photo is so pretty!
照片 上 的 人 是 谁？|zhào piàn shang de rén shì shéi?|Who is the person in the photo?
我 想 看 你 的 照片。|wǒ xiǎng kàn nǐ de zhào piàn.|I want to see your photos.
桌子 上 有 两 张 照片。|zhuō zi shang yǒu liǎng zhāng zhào piàn.|There are two photos on the table.
这 不+是 我 的 照片。|zhè bú shì wǒ de zhào piàn.|This is not my photo.
他 还 在 宿舍。|tā hái zài sù shè.|He is still in the dormitory.
你 还 有 问题 吗？|nǐ hái yǒu wèn tí ma?|Do you still have questions?
我 还 想 喝 茶。|wǒ hái xiǎng hē chá.|I want some more tea.
你 工作 还 忙 吗？|nǐ gōng zuò hái máng ma?|Are you still busy at work?
你 还 有 多少 钱？|nǐ hái yǒu duō shao qián?|How much money do you still have?
她 还 会 说 法语。|tā hái huì shuō fǎ yǔ.|She can also speak French.
这些 水果 一共 多少 钱？|zhè xiē shuǐ guǒ yí gòng duō shao qián?|How much is this fruit altogether?
一共 十 块 钱。|yí gòng shí kuài qián.|It is ten yuan altogether.
我们 班 一共 有 十 个 人。|wǒ men bān yí gòng yǒu shí gè rén.|There are ten people in our class altogether.
你 一共 买 了 几 本 书？|nǐ yí gòng mǎi le jǐ běn shū?|How many books did you buy altogether?
我 一共 有 四 张 名片。|wǒ yí gòng yǒu sì zhāng míng piàn.|I have four business cards altogether.
桌子 上 一共 有 六 个 苹果。|zhuō zi shang yí gòng yǒu liù gè píng guǒ.|There are six apples on the table altogether.
我 有 一 只 小+狗。|wǒ yǒu yì zhī xiǎo gǒu.|I have a puppy.
小+狗 真 可爱！|xiǎo gǒu zhēn kě ài!|The puppy is so cute!
你们 家 有 没有 小+狗？|nǐ men jiā yǒu méi yǒu xiǎo gǒu?|Does your family have a puppy?
小+狗 在 喝 水。|xiǎo gǒu zài hē shuǐ.|The puppy is drinking water.
这 只 小+狗 叫 什么 名字？|zhè zhī xiǎo gǒu jiào shén me míng zi?|What is this puppy's name?
妹妹 和 小+狗 在 公园 玩。|mèi mei hé xiǎo gǒu zài gōng yuán wán.|My younger sister is playing with the puppy in the park.
小+狗 睡觉 了。|xiǎo gǒu shuì jiào le.|The puppy has gone to sleep.
我 爱 我 的 小+狗。|wǒ ài wǒ de xiǎo gǒu.|I love my puppy.
你 当然 可以 进来。|nǐ dāng rán kě yǐ jìn lai.|Of course you can come in.
你 当然 能 去。|nǐ dāng rán néng qù.|Of course you can go.
我 当然 认识 她。|wǒ dāng rán rèn shi tā.|Of course I know her.
当然，我们 是 朋友。|dāng rán, wǒ men shì péng you.|Of course, we are friends.
我 当然 喜欢 中国。|wǒ dāng rán xǐ huan zhōng guó.|Of course I like China.
他 当然 会 说 汉语。|tā dāng rán huì shuō hàn yǔ.|Of course he can speak Chinese.
当然 不+是！|dāng rán bú shì!|Of course not!
妈妈 当然 爱 我们。|mā ma dāng rán ài wǒ men.|Of course Mom loves us.
这 是 什么 东西？|zhè shì shén me dōng xi?|What is this thing?
我 想 去 商店 买 东西。|wǒ xiǎng qù shāng diàn mǎi dōng xi.|I want to go to the shop to buy some things.
这 个 东西 是 谁 的？|zhè gè dōng xi shì shéi de?|Whose thing is this?
书包 里 有 很 多 东西。|shū bāo lǐ yǒu hěn duō dōng xi.|There are many things in the schoolbag.
你 想 吃 什么 东西？|nǐ xiǎng chī shén me dōng xi?|What would you like to eat?
我 的 东西 在 宿舍。|wǒ de dōng xi zài sù shè.|My things are in the dormitory.
他 在 找 东西。|tā zài zhǎo dōng xi.|He is looking for something.
今天 我们 学 了 很 多 新 东西。|jīn tiān wǒ men xué le hěn duō xīn dōng xi.|We learned many new things today.
你 喜欢 这 座 城市 吗？|nǐ xǐ huan zhè zuò chéng shì ma?|Do you like this city?
上海 是 一 座 大 城市。|shàng hǎi shì yí zuò dà chéng shì.|Shanghai is a big city.
这 座 城市 很 漂亮。|zhè zuò chéng shì hěn piào liang.|This city is beautiful.
我 住 在 一 座 小 城市。|wǒ zhù zài yí zuò xiǎo chéng shì.|I live in a small city.
你 去过 中国 的 哪 座 城市？|nǐ qù guo zhōng guó de nǎ zuò chéng shì?|Which city in China have you been to?
这 座 城市 有 很 多 公园。|zhè zuò chéng shì yǒu hěn duō gōng yuán.|This city has many parks.
请 介绍 一下 你 的 城市。|qǐng jiè shào yí xià nǐ de chéng shì.|Please tell us a little about your city.
春天 来 了！|chūn tiān lái le!|Spring has come!
我 最 喜欢 春天。|wǒ zuì xǐ huan chūn tiān.|I like spring most.
春天 的 花 很 漂亮。|chūn tiān de huā hěn piào liang.|Spring flowers are beautiful.
春天 我们 去 爬山 吧。|chūn tiān wǒ men qù pá shān ba.|Let's go hiking in spring.
这儿 的 春天 很 暖和。|zhè ér de chūn tiān hěn nuǎn huo.|Spring here is warm.
你 喜欢 春天 还是 夏天？|nǐ xǐ huan chūn tiān hái shi xià tiān?|Do you like spring or summer?
春天 天气 很 好。|chūn tiān tiān qì hěn hǎo.|The weather is good in spring.
今年 春天 我 想 去 中国。|jīn nián chūn tiān wǒ xiǎng qù zhōng guó.|This spring I want to go to China.
你 几 岁 了？|nǐ jǐ suì le?|How old are you?
我 哥哥 二 十 岁。|wǒ gē ge èr shí suì.|My older brother is twenty years old.
这 只 猫 两 岁 了。|zhè zhī māo liǎng suì le.|This cat is two years old now.
小+狗 一 岁 了。|xiǎo gǒu yí suì le.|The puppy is one year old now.
我 没有 钱 买 新 自行车。|wǒ méi yǒu qián mǎi xīn zì xíng chē.|I have no money to buy a new bicycle.
这 本 词典 多少 钱？|zhè běn cí diǎn duō shao qián?|How much is this dictionary?
`;
