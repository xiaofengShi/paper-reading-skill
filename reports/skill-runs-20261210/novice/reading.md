<!-- paper-reading-lang: en -->
<!-- paper-reading-mode: brief -->

<!-- Read arXiv 1503.02531v1, PDF pp. 1–9 including tables, discussion and references.
PDF SHA-256: 74e6689115c539db499f9d6153edecb364059926fd45402454f8210442444c5a.
Audience: comfortable with probabilities. Bridge model scores, training loss, and the distinction between training and deployment. -->

# How a small model learns from a larger one

A large model can spend more compute learning to predict than a deployed model can spend answering each request. Hinton, Vinyals, and Dean use **distillation** to move some of that learning into one deployable model. The larger **teacher** supplies probabilities the smaller **student** learns to imitate during training. The student can then make predictions on its own.

## What a probability distribution teaches

A **hard label** names the correct category, such as cat. A **soft target** is a teacher's distribution over every category, such as 0.70 cat, 0.25 dog, and 0.05 fox. In this teaching example, the probabilities teach the student two things at once. Cat is the most likely answer, and the teacher considers dog a more plausible mistake than fox. The hard label alone supplies the first piece.

The teacher can be one large model or an **ensemble**, a group of models whose predictions are combined. A student has fewer resources, so training aims to approximate the teacher's useful predictions. How closely it can match depends on the student's capacity and the transfer examples.

## A temperature makes small probabilities easier to see

A model first produces a raw score for each category. These scores are **logits**. **Softmax** turns them into probabilities by exponentiating the scores and dividing each result by their sum. Temperature $T$ rescales the scores before that calculation (Eq. 1).

$$
q_i(T)=\frac{\exp(z_i/T)}{\sum_j\exp(z_j/T)}.
$$

Here $z_i$ is the logit for class $i$, and $j$ runs over the classes. In a teaching example with logits $(2,1,0)$, setting $T=1$ gives roughly $(0.67,0.24,0.09)$. At $T=2$ the distribution becomes $(0.51,0.31,0.19)$ after rounding. The order stays the same, but the smaller probabilities are easier to learn from.

## From teacher predictions to deployment

1. Run the trained teacher on examples used for transfer. At a chosen temperature, save its probability distribution for each example.
2. Train the student to predict those distributions at the **same temperature**. The probability-matching loss, called cross-entropy, penalizes the student for assigning too little probability to categories the teacher rates highly. If the true labels are available, a second loss encourages the correct answer at $T=1$. Section 2 scales the soft-target term by $T^2$ when mixing the terms to account for the approximate scaling of its gradient.
3. For deployment, keep the trained student's parameters and use it at $T=1$. Neither the teacher's predictions nor the teacher model are needed for ordinary student inference.

## What the comparisons show

On MNIST handwritten digits, the authors' larger, regularized model made 67 test errors. A smaller model trained without that regularization made 146. Adding the teacher-matching objective to the smaller model at $T=20$ reduced its errors to 74 (Section 3). In that setup, the student recovered most of the gap. The authors' very small students did better at intermediate temperatures, so the MNIST result does not identify one temperature for all students.

In the speech test (Section 4.1, Table 1), **frame accuracy** measures local acoustic classifications. **Word error rate** measures transcription mistakes relative to the number of reference words. A higher frame accuracy or lower word error rate indicates better performance for its own metric.

| System | Test frame accuracy | Word error rate |
| --- | ---: | ---: |
| Single-model baseline | 58.9% | 10.9% |
| Ten-model teacher ensemble | 61.1% | 10.7% |
| Distilled single student | 60.8% | 10.7% |

The student improved frame accuracy by 1.9 percentage points over the single-model baseline. The ensemble improved it by 2.2 points, so the student recovered about 86% of that improvement. The two 10.7% word error rates agree at the reported precision. This comparison measures the given speech setup, not universal equality between a student and its teacher.

The paper also reports a separate image experiment that combines a general model with models specialized in easily confused categories. Its discussion leaves transferring that specialist ensemble back into one model open (Sections 5 and 8).

```paper-check
{"title":"Check the training and deployment steps","items":[{"question":"A teacher and student both use temperature 2 for probability matching. What changes after training?","answer":"At deployment the trained student predicts by itself with temperature 1. The temperature-2 targets were inputs to the training loss. They are no longer needed to make predictions.","source":"Section 2, Eq. 1 and the training procedure"}]}
```

## Sources

Geoffrey Hinton, Oriol Vinyals, and Jeff Dean. *Distilling the Knowledge in a Neural Network*. arXiv:1503.02531v1, 9 March 2015. [Audited paper version](https://arxiv.org/abs/1503.02531v1).
